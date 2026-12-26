import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser, isAdminRole } from "@/lib/auth";
import { hasGuestOrderAccess } from "@/lib/order-access";
import {
  processVerifiedWebhookEvent,
  releaseExpiredReservations,
} from "@/lib/orders";
import { PapiProvider } from "@/lib/payments/papi-provider";

export async function GET(
  _request: Request,
  context: { params: Promise<{ orderNumber: string }> }
) {
  try {
    await releaseExpiredReservations();
    const { orderNumber } = await context.params;

    const loadOrder = () =>
      prisma.order.findUnique({
        where: { orderNumber },
        include: {
          items: true,
          shipments: { orderBy: { createdAt: "desc" }, take: 1 },
          payments: {
            orderBy: { createdAt: "desc" },
            take: 1,
            select: {
              provider: true,
              method: true,
              transactionRef: true,
              providerRef: true,
              status: true,
              checkoutUrl: true,
              errorMessage: true,
              verifiedAt: true,
            },
          },
        },
      });

    let order = await loadOrder();

    if (!order) {
      return NextResponse.json({ error: "Commande introuvable." }, { status: 404 });
    }

    const user = await getSessionUser();
    const isOwner = Boolean(user && order.userId === user.id);
    const isAdmin = Boolean(user && isAdminRole(user.roleCode));
    const guestAuthorized = await hasGuestOrderAccess(orderNumber);

    if (!isOwner && !isAdmin && !guestAuthorized) {
      return NextResponse.json(
        { error: "Accès non autorisé à cette commande." },
        { status: 403 }
      );
    }

    // Authoritative server-to-server status reconciliation with Papi.mg if still PENDING
    const latestPayment = order.payments[0];
    if (
      order.paymentStatus === "PENDING" &&
      latestPayment?.provider === "PAPI" &&
      latestPayment.status === "PENDING"
    ) {
      const papi = new PapiProvider();
      if (await papi.isAvailableAsync()) {
        const preferHosted =
          latestPayment.method === "CARD_HOSTED" ||
          latestPayment.method === "ORANGE_MONEY";
        const lookupRef =
          latestPayment.providerRef || latestPayment.transactionRef;
        const remote = await papi.fetchAuthoritativeStatus(
          lookupRef,
          preferHosted
        );
        if (remote.found && remote.status && remote.status !== "PENDING") {
          await processVerifiedWebhookEvent({
            provider: "PAPI",
            eventId: `sync:${remote.providerRef || latestPayment.transactionRef}:${remote.status}`,
            signatureValid: true,
            transactionRef: latestPayment.transactionRef,
            providerRef: remote.providerRef || latestPayment.providerRef || undefined,
            status: remote.status,
            amountMinor: remote.amountMinor,
            currency: remote.currency || order.currency,
            rawPayload: remote.rawPayload ?? { source: "server-sync" },
          });
          const refreshed = await loadOrder();
          if (refreshed) order = refreshed;
        }
      }
    }

    return NextResponse.json({ order });
  } catch (err) {
    console.error("[API order status GET]", err);
    return NextResponse.json(
      { error: "Erreur lors de la consultation de la commande." },
      { status: 500 }
    );
  }
}
