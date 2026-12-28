import { NextResponse } from "next/server";
import crypto from "crypto";
import { prisma } from "@/lib/prisma";
import { getSessionUser, verifySameOrigin } from "@/lib/auth";
import { createOrderWithReservation } from "@/lib/orders";
import { paymentService } from "@/lib/payments/payment-service";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { checkoutSchema } from "@/lib/validation";
import {
  appendOrderAccessCookie,
  ORDER_ACCESS_COOKIE,
} from "@/lib/order-access";

export async function POST(request: Request) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Origine non autorisée." }, { status: 403 });
  }

  const ip = getClientIp(request.headers);
  const rl = checkRateLimit(`checkout:${ip}`, 15, 10 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Trop de tentatives de commande. Patientez quelques instants." },
      { status: 429 }
    );
  }

  try {
    const sessionUser = await getSessionUser();
    if (!sessionUser) {
      return NextResponse.json(
        {
          error:
            "Veuillez créer un compte ou vous connecter pour finaliser votre commande.",
        },
        { status: 401 }
      );
    }

    const body = await request.json();
    const parsed = checkoutSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Formulaire de commande invalide." },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const provider = paymentService.resolveProviderForMethod(data.paymentMethod);
    const providerAvailable = await paymentService.isProviderAvailableAsync(
      data.paymentMethod
    );

    if (!providerAvailable) {
      const msg =
        data.paymentMethod === "STRIPE_CARD"
          ? "Stripe est désactivé pour les entreprises établies à Madagascar. Choisissez un autre moyen de paiement."
          : `Le prestataire de paiement (${provider.name}) n'est pas encore configuré. Renseignez les clés API dans /admin/parametres ou dans les variables d'environnement.`;
      return NextResponse.json({ error: msg }, { status: 422 });
    }

    if (
      (data.paymentMethod === "MVOLA" ||
        data.paymentMethod === "ORANGE_MONEY" ||
        data.paymentMethod === "AIRTEL_MONEY") &&
      !(data.payerPhone || data.customerPhone)
    ) {
      return NextResponse.json(
        { error: "Numéro de téléphone Mobile Money requis." },
        { status: 400 }
      );
    }

    const { order, reused } = await createOrderWithReservation({
      userId: sessionUser.id,
      customerFirstName: data.customerFirstName,
      customerLastName: data.customerLastName,
      customerEmail: data.customerEmail,
      customerPhone: data.customerPhone,
      shippingAddress: data.shippingAddress,
      shippingCity: data.shippingCity,
      shippingRegion: data.shippingRegion,
      deliveryNotes: data.deliveryNotes,
      deliveryZoneId: data.deliveryZoneId,
      paymentMethod: data.paymentMethod,
      couponCode: data.couponCode,
      idempotencyKey: data.idempotencyKey,
      items: data.items,
    });

    if (reused && order.payments.length > 0) {
      const latestPayment = order.payments[0];
      const cookieVal = await appendOrderAccessCookie(null, order.orderNumber);
      const res = NextResponse.json({
        orderNumber: order.orderNumber,
        orderStatus: order.orderStatus,
        paymentStatus: order.paymentStatus,
        checkoutUrl: latestPayment.checkoutUrl,
        transactionRef: latestPayment.transactionRef,
        instructions:
          "Commande déjà initialisée. Vous pouvez finaliser le paiement en cours.",
      });
      res.cookies.set({
        name: ORDER_ACCESS_COOKIE,
        value: cookieVal,
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: 60 * 60 * 24 * 7,
      });
      return res;
    }

    const transactionRef = `JUP-${Date.now()}-${crypto
      .randomBytes(4)
      .toString("hex")
      .toUpperCase()}`;

    const payment = await prisma.payment.create({
      data: {
        orderId: order.id,
        provider: provider.name,
        method: data.paymentMethod,
        transactionRef,
        amountMinor: order.totalMinor,
        currency: order.currency,
        status: "PENDING",
        payerPhone: data.payerPhone || data.customerPhone,
        expiresAt: order.stockReservedUntil,
        idempotencyKey: `${data.idempotencyKey}:pay`,
      },
    });

    const forwardedProto =
      request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim() || "https";
    const forwardedHost =
      request.headers.get("x-forwarded-host")?.split(",")[0]?.trim() ||
      request.headers.get("host")?.trim();
    const derivedOrigin = forwardedHost
      ? `${forwardedHost.includes("localhost") ? "http" : forwardedProto}://${forwardedHost}`
      : "";
    const configuredSiteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(
      /\/+$/,
      ""
    );
    const siteUrl =
      (configuredSiteUrl && !configuredSiteUrl.includes("localhost")
        ? configuredSiteUrl
        : derivedOrigin || configuredSiteUrl) || "http://localhost:3000";

    const webhookSlug = provider.name.toLowerCase();

    try {
      const result = await paymentService.initiatePayment({
        orderId: order.id,
        orderNumber: order.orderNumber,
        amountMinor: order.totalMinor,
        currency: order.currency,
        method: data.paymentMethod,
        customerName: `${order.customerFirstName} ${order.customerLastName}`,
        customerEmail: order.customerEmail,
        customerPhone: order.customerPhone,
        payerPhone: data.payerPhone || order.customerPhone,
        transactionRef,
        description: `Commande ${order.orderNumber} — Maison d'Édition Jupiter`,
        successUrl: `${siteUrl}/commande/confirmation/${order.orderNumber}`,
        failureUrl: `${siteUrl}/commande/paiement-echec/${order.orderNumber}`,
        notificationUrl: `${siteUrl}/api/payments/webhooks/${webhookSlug}`,
      });

      await prisma.payment.update({
        where: { id: payment.id },
        data: {
          providerRef: result.providerRef,
          checkoutUrl: result.checkoutUrl,
          rawRequest: (result.rawRequest ?? {}) as object,
          rawResponse: (result.rawResponse ?? {}) as object,
        },
      });

      // Clear authenticated user's cart after successful payment initiation
      if (sessionUser) {
        const cart = await prisma.cart.findFirst({
          where: { userId: sessionUser.id },
        });
        if (cart) {
          await prisma.cartItem.deleteMany({ where: { cartId: cart.id } });
          await prisma.cart.update({
            where: { id: cart.id },
            data: { couponCode: null },
          });
        }
      }

      const cookieVal = await appendOrderAccessCookie(null, order.orderNumber);
      const response = NextResponse.json(
        {
          orderNumber: order.orderNumber,
          orderStatus: order.orderStatus,
          paymentStatus: order.paymentStatus,
          transactionRef,
          checkoutUrl: result.checkoutUrl ?? null,
          requiresPhoneConfirmation: Boolean(result.requiresPhoneConfirmation),
          instructions: result.instructions,
        },
        { status: 201 }
      );

      response.cookies.set({
        name: ORDER_ACCESS_COOKIE,
        value: cookieVal,
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: 60 * 60 * 24 * 7,
      });

      return response;
    } catch (gatewayErr) {
      const msg =
        gatewayErr instanceof Error
          ? gatewayErr.message
          : "Échec d'initialisation du paiement.";

      await prisma.$transaction(async (tx) => {
        await tx.payment.update({
          where: { id: payment.id },
          data: { status: "FAILED", errorMessage: msg },
        });
        await tx.order.update({
          where: { id: order.id },
          data: {
            paymentStatus: "FAILED",
            orderStatus: "CANCELLED",
            stockReleasedAt: new Date(),
            cancelledAt: new Date(),
          },
        });
        for (const item of order.items) {
          if (!item.bookId) continue;
          const b = await tx.book.findUnique({ where: { id: item.bookId } });
          if (!b || !b.manageStock) continue;
          const dec = Math.min(b.reservedQty, item.quantity);
          if (dec > 0) {
            await tx.book.update({
              where: { id: b.id },
              data: { reservedQty: { decrement: dec } },
            });
            await tx.stockMovement.create({
              data: {
                bookId: b.id,
                orderId: order.id,
                type: "RELEASE",
                quantityDelta: dec,
                previousQty: b.stockQty - b.reservedQty,
                newQty: b.stockQty - (b.reservedQty - dec),
                reason: `Libération suite erreur initiation paiement (${order.orderNumber})`,
              },
            });
          }
        }
      });

      return NextResponse.json({ error: msg }, { status: 502 });
    }
  } catch (err) {
    console.error("[API checkout POST]", err);
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Erreur lors de la création de la commande.",
      },
      { status: 400 }
    );
  }
}
