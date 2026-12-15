import crypto from "crypto";
import { Prisma } from "@prisma/client";
import { prisma } from "./prisma";
import { sendOrderCreatedEmail, sendPaymentConfirmedEmail } from "./email";
import {
  getAvailableBookQuantity,
  PAYMENT_METHOD_LABELS,
} from "./constants";
import type { PaymentMethodType, PaymentProviderName, UnifiedPaymentStatus } from "./payments/types";

export interface CheckoutItemInput {
  bookId: string;
  quantity: number;
}

export function getEffectiveBookPrice(book: {
  priceMinor: number | null;
  promoPriceMinor: number | null;
  priceVerified: boolean;
}): number | null {
  if (book.priceMinor === null || book.priceMinor <= 0) {
    return null;
  }
  if (
    book.promoPriceMinor !== null &&
    book.promoPriceMinor > 0 &&
    book.promoPriceMinor < book.priceMinor
  ) {
    return book.promoPriceMinor;
  }
  return book.priceMinor;
}

/**
 * Libère les réservations de stock des commandes en attente expirées afin
 * qu'aucun stock ne reste bloqué indéfiniment après un abandon de paiement.
 */
export async function releaseExpiredReservations(): Promise<number> {
  const now = new Date();
  const expiredOrders = await prisma.order.findMany({
    where: {
      orderStatus: "PENDING_PAYMENT",
      paymentStatus: "PENDING",
      stockReleasedAt: null,
      stockReservedUntil: { lt: now },
    },
    include: { items: true },
    take: 25,
  });

  if (expiredOrders.length === 0) return 0;

  let releasedCount = 0;
  for (const order of expiredOrders) {
    await prisma.$transaction(async (tx) => {
      const updated = await tx.order.updateMany({
        where: {
          id: order.id,
          orderStatus: "PENDING_PAYMENT",
          stockReleasedAt: null,
        },
        data: {
          orderStatus: "CANCELLED",
          paymentStatus: "CANCELLED",
          stockReleasedAt: now,
          cancelledAt: now,
        },
      });
      if (updated.count === 0) return;

      await tx.payment.updateMany({
        where: { orderId: order.id, status: "PENDING" },
        data: { status: "CANCELLED", errorMessage: "Délai de paiement expiré" },
      });

      for (const item of order.items) {
        if (!item.bookId) continue;
        const book = await tx.book.findUnique({ where: { id: item.bookId } });
        if (!book || !book.manageStock) continue;
        const decrementBy = Math.min(book.reservedQty, item.quantity);
        if (decrementBy > 0) {
          await tx.book.update({
            where: { id: book.id },
            data: { reservedQty: { decrement: decrementBy } },
          });
          await tx.stockMovement.create({
            data: {
              bookId: book.id,
              orderId: order.id,
              type: "RELEASE",
              quantityDelta: decrementBy,
              previousQty: book.stockQty - book.reservedQty,
              newQty: book.stockQty - (book.reservedQty - decrementBy),
              reason: `Libération automatique réservation expirée (${order.orderNumber})`,
            },
          });
        }
      }
      releasedCount += 1;
    });
  }

  return releasedCount;
}

export function calculateCouponDiscount(params: {
  coupon: {
    discountType: "PERCENTAGE" | "FIXED";
    discountValue: number;
    minOrderMinor: number;
    maxUses: number | null;
    usedCount: number;
    startsAt: Date | null;
    endsAt: Date | null;
    applicableBookIds: unknown;
    isActive: boolean;
  };
  items: { bookId: string; lineTotalMinor: number }[];
  subtotalMinor: number;
}): { valid: boolean; discountMinor: number; reason?: string } {
  const { coupon, items, subtotalMinor } = params;
  const now = new Date();

  if (!coupon.isActive) {
    return { valid: false, discountMinor: 0, reason: "Code promo inactif." };
  }
  if (coupon.startsAt && coupon.startsAt > now) {
    return { valid: false, discountMinor: 0, reason: "Ce code promo n'est pas encore actif." };
  }
  if (coupon.endsAt && coupon.endsAt < now) {
    return { valid: false, discountMinor: 0, reason: "Ce code promo a expiré." };
  }
  if (coupon.maxUses !== null && coupon.usedCount >= coupon.maxUses) {
    return {
      valid: false,
      discountMinor: 0,
      reason: "Ce code promo a atteint son nombre maximal d'utilisations.",
    };
  }
  if (subtotalMinor < coupon.minOrderMinor) {
    return {
      valid: false,
      discountMinor: 0,
      reason: `Montant minimum requis : ${coupon.minOrderMinor} Ar.`,
    };
  }

  let eligibleBase = subtotalMinor;
  if (Array.isArray(coupon.applicableBookIds) && coupon.applicableBookIds.length > 0) {
    const allowed = new Set(coupon.applicableBookIds.map(String));
    eligibleBase = items
      .filter((item) => allowed.has(item.bookId))
      .reduce((acc, item) => acc + item.lineTotalMinor, 0);
    if (eligibleBase <= 0) {
      return {
        valid: false,
        discountMinor: 0,
        reason: "Ce code promo ne s'applique à aucun livre de votre panier.",
      };
    }
  }

  const rawDiscount =
    coupon.discountType === "PERCENTAGE"
      ? Math.round((eligibleBase * coupon.discountValue) / 100)
      : coupon.discountValue;

  return {
    valid: true,
    discountMinor: Math.max(0, Math.min(rawDiscount, eligibleBase)),
  };
}

export async function generateOrderNumber(tx: Prisma.TransactionClient): Promise<string> {
  const year = new Date().getFullYear();
  const count = await tx.order.count();
  const rand = crypto.randomBytes(2).toString("hex").toUpperCase();
  return `JUP-${year}-${String(count + 1).padStart(5, "0")}-${rand}`;
}

export async function createOrderWithReservation(params: {
  userId?: string | null;
  customerFirstName: string;
  customerLastName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: string;
  shippingCity: string;
  shippingRegion: string;
  deliveryNotes?: string;
  deliveryZoneId: string;
  paymentMethod: PaymentMethodType;
  couponCode?: string;
  idempotencyKey: string;
  items: CheckoutItemInput[];
}) {
  await releaseExpiredReservations();

  // Check idempotency first
  const existingOrder = await prisma.order.findUnique({
    where: { idempotencyKey: params.idempotencyKey },
    include: { items: true, payments: true },
  });
  if (existingOrder) {
    return { order: existingOrder, reused: true };
  }

  const reservationMinutes = Number(process.env.STOCK_RESERVATION_MINUTES || 20);
  const stockReservedUntil = new Date(Date.now() + reservationMinutes * 60 * 1000);

  const createdOrder = await prisma.$transaction(async (tx) => {
    const zone = await tx.deliveryZone.findFirst({
      where: { id: params.deliveryZoneId, isActive: true },
    });
    if (!zone) {
      throw new Error("Mode de livraison invalide ou indisponible.");
    }

    const bookIds = [...new Set(params.items.map((i) => i.bookId))];
    const books = await tx.book.findMany({
      where: { id: { in: bookIds }, status: "PUBLISHED", deletedAt: null },
      include: { author: true },
    });

    const bookMap = new Map(books.map((b) => [b.id, b]));
    let subtotalMinor = 0;

    const preparedItems: {
      bookId: string;
      titleSnapshot: string;
      authorSnapshot: string;
      isbnSnapshot: string | null;
      coverImageSnapshot: string;
      unitPriceMinor: number;
      quantity: number;
      lineTotalMinor: number;
    }[] = [];

    for (const reqItem of params.items) {
      const book = bookMap.get(reqItem.bookId);
      if (!book) {
        throw new Error("Un des ouvrages demandés est introuvable ou indisponible.");
      }

      const unitPrice = getEffectiveBookPrice(book);
      if (unitPrice === null) {
        throw new Error(
          `L'ouvrage « ${book.title} » n'a pas encore de tarif défini en boutique.`
        );
      }

      // Print-on-demand books (`manageStock = false`) are built to order without stock lock.
      if (book.manageStock) {
        // Atomic stock reservation check directly in SQL WHERE condition
        const updatedRows = await tx.$executeRaw`
          UPDATE books
          SET reservedQty = reservedQty + ${reqItem.quantity}
          WHERE id = ${book.id}
            AND status = 'PUBLISHED'
            AND deletedAt IS NULL
            AND (stockQty - reservedQty) >= ${reqItem.quantity}
        `;

        if (updatedRows === 0) {
          const available = getAvailableBookQuantity(book);
          throw new Error(
            `Stock insuffisant pour « ${book.title} » (disponible : ${available}).`
          );
        }
      }

      const lineTotalMinor = unitPrice * reqItem.quantity;
      subtotalMinor += lineTotalMinor;

      preparedItems.push({
        bookId: book.id,
        titleSnapshot: book.title,
        authorSnapshot: book.author.name,
        isbnSnapshot: book.isbn,
        coverImageSnapshot: book.coverImageUrl,
        unitPriceMinor: unitPrice,
        quantity: reqItem.quantity,
        lineTotalMinor,
      });
    }

    let discountMinor = 0;
    let appliedCouponCode: string | null = null;
    if (params.couponCode && params.couponCode.trim()) {
      const coupon = await tx.coupon.findUnique({
        where: { code: params.couponCode.trim().toUpperCase() },
      });
      if (!coupon) {
        throw new Error("Code promotionnel introuvable.");
      }
      const discountResult = calculateCouponDiscount({
        coupon,
        items: preparedItems.map((i) => ({
          bookId: i.bookId,
          lineTotalMinor: i.lineTotalMinor,
        })),
        subtotalMinor,
      });
      if (!discountResult.valid) {
        throw new Error(discountResult.reason || "Code promotionnel invalide.");
      }
      discountMinor = discountResult.discountMinor;
      appliedCouponCode = coupon.code;
    }

    const shippingMinor = zone.feeMinor;
    const totalMinor = Math.max(0, subtotalMinor - discountMinor + shippingMinor);
    const orderNumber = await generateOrderNumber(tx);

    const order = await tx.order.create({
      data: {
        orderNumber,
        userId: params.userId ?? null,
        customerFirstName: params.customerFirstName,
        customerLastName: params.customerLastName,
        customerEmail: params.customerEmail,
        customerPhone: params.customerPhone,
        shippingAddress: params.shippingAddress,
        shippingCity: params.shippingCity,
        shippingRegion: params.shippingRegion,
        deliveryNotes: params.deliveryNotes,
        deliveryZoneId: zone.id,
        deliveryMethodName: zone.name,
        currency: "MGA",
        subtotalMinor,
        discountMinor,
        shippingMinor,
        totalMinor,
        couponCode: appliedCouponCode,
        orderStatus: "PENDING_PAYMENT",
        paymentStatus: "PENDING",
        paymentMethod: params.paymentMethod,
        stockReservedUntil,
        idempotencyKey: params.idempotencyKey,
        items: { create: preparedItems },
        shipments: {
          create: {
            deliveryZoneId: zone.id,
            status: "PENDING",
            history: [
              {
                status: "PENDING",
                label: "Commande créée, en attente de paiement",
                timestamp: new Date().toISOString(),
              },
            ],
          },
        },
      },
      include: { items: true, payments: true },
    });

    // Log stock reservation movements only for stock-tracked titles
    for (const item of preparedItems) {
      const book = bookMap.get(item.bookId)!;
      if (!book.manageStock) continue;
      await tx.stockMovement.create({
        data: {
          bookId: item.bookId,
          orderId: order.id,
          type: "RESERVE",
          quantityDelta: -item.quantity,
          previousQty: book.stockQty - book.reservedQty,
          newQty: book.stockQty - book.reservedQty - item.quantity,
          reason: `Réservation commande ${orderNumber}`,
        },
      });
    }

    return order;
  });

  // Non-blocking order registration email
  void sendOrderCreatedEmail({
    to: createdOrder.customerEmail,
    customerName: `${createdOrder.customerFirstName} ${createdOrder.customerLastName}`,
    orderNumber: createdOrder.orderNumber,
    totalMinor: createdOrder.totalMinor,
    paymentMethodLabel:
      PAYMENT_METHOD_LABELS[createdOrder.paymentMethod] || createdOrder.paymentMethod,
    items: createdOrder.items.map((i) => ({
      title: i.titleSnapshot,
      quantity: i.quantity,
      lineTotalMinor: i.lineTotalMinor,
    })),
  });

  return { order: createdOrder, reused: false };
}

/**
 * Traite une notification serveur vérifiée (webhook) de façon atomique et idempotente.
 * Seul ce traitement serveur peut confirmer une commande comme PAYÉE et décrémenter le stock réel.
 */
export async function processVerifiedWebhookEvent(params: {
  provider: PaymentProviderName;
  eventId?: string;
  signature?: string;
  signatureValid: boolean;
  transactionRef?: string;
  providerRef?: string;
  status?: UnifiedPaymentStatus;
  amountMinor?: number;
  currency?: string;
  rawPayload: Record<string, unknown>;
  reason?: string;
}) {
  const now = new Date();

  if (!params.signatureValid || !params.transactionRef || !params.status) {
    await prisma.paymentWebhook.create({
      data: {
        provider: params.provider,
        eventId: params.eventId,
        signature: params.signature,
        signatureValid: false,
        payload: params.rawPayload as object,
        status: "REJECTED_INVALID",
        errorMessage: params.reason || "Notification invalide ou référence manquante",
        processedAt: now,
      },
    });
    return { processed: false, status: "REJECTED_INVALID" as const };
  }

  const payment = await prisma.payment.findUnique({
    where: { transactionRef: params.transactionRef },
    include: { order: { include: { items: true } } },
  });

  if (!payment) {
    await prisma.paymentWebhook.create({
      data: {
        provider: params.provider,
        eventId: params.eventId,
        signature: params.signature,
        signatureValid: true,
        payload: params.rawPayload as object,
        status: "FAILED",
        errorMessage: `Paiement introuvable pour référence ${params.transactionRef}`,
        processedAt: now,
      },
    });
    return { processed: false, status: "NOT_FOUND" as const };
  }

  // Verify amount and currency integrity against fraudulent mismatched payloads
  if (
    typeof params.amountMinor === "number" &&
    params.amountMinor !== payment.amountMinor
  ) {
    await prisma.paymentWebhook.create({
      data: {
        paymentId: payment.id,
        provider: params.provider,
        eventId: params.eventId,
        signature: params.signature,
        signatureValid: true,
        payload: params.rawPayload as object,
        status: "REJECTED_INVALID",
        errorMessage: `Montant incohérent : attendu ${payment.amountMinor}, reçu ${params.amountMinor}`,
        processedAt: now,
      },
    });
    return { processed: false, status: "AMOUNT_MISMATCH" as const };
  }

  if (params.currency && params.currency.toUpperCase() !== payment.currency) {
    await prisma.paymentWebhook.create({
      data: {
        paymentId: payment.id,
        provider: params.provider,
        eventId: params.eventId,
        signature: params.signature,
        signatureValid: true,
        payload: params.rawPayload as object,
        status: "REJECTED_INVALID",
        errorMessage: `Devise incohérente : attendue ${payment.currency}, reçue ${params.currency}`,
        processedAt: now,
      },
    });
    return { processed: false, status: "CURRENCY_MISMATCH" as const };
  }

  // Idempotency guard: if payment is already finalized with same status, ignore duplicate webhook
  if (
    payment.status === "SUCCESS" &&
    params.status === "SUCCESS"
  ) {
    await prisma.paymentWebhook.create({
      data: {
        paymentId: payment.id,
        provider: params.provider,
        eventId: params.eventId,
        signature: params.signature,
        signatureValid: true,
        payload: params.rawPayload as object,
        status: "IGNORED_DUPLICATE",
        processedAt: now,
      },
    });
    return { processed: true, status: "IGNORED_DUPLICATE" as const };
  }

  const outcome = await prisma.$transaction(async (tx) => {
    const freshPayment = await tx.payment.findUnique({
      where: { id: payment.id },
      include: { order: { include: { items: true } } },
    });
    if (!freshPayment) throw new Error("Paiement introuvable");

    if (freshPayment.status === "SUCCESS" && params.status === "SUCCESS") {
      await tx.paymentWebhook.create({
        data: {
          paymentId: freshPayment.id,
          provider: params.provider,
          eventId: params.eventId,
          signature: params.signature,
          signatureValid: true,
          payload: params.rawPayload as object,
          status: "IGNORED_DUPLICATE",
          processedAt: now,
        },
      });
      return { duplicate: true, confirmed: false, order: freshPayment.order };
    }

    await tx.payment.update({
      where: { id: freshPayment.id },
      data: {
        status: params.status,
        providerRef: params.providerRef || freshPayment.providerRef,
        verifiedAt: params.status === "SUCCESS" ? now : freshPayment.verifiedAt,
        rawResponse: params.rawPayload as object,
      },
    });

    if (params.status === "SUCCESS") {
      // Transition order to PAYMENT_CONFIRMED and finalize stock deduction
      await tx.order.update({
        where: { id: freshPayment.orderId },
        data: {
          paymentStatus: "SUCCESS",
          orderStatus: "PAYMENT_CONFIRMED",
          paidAt: now,
        },
      });

      for (const item of freshPayment.order.items) {
        if (!item.bookId) continue;
        const book = await tx.book.findUnique({ where: { id: item.bookId } });
        if (!book) continue;

        if (!book.manageStock) {
          await tx.book.update({
            where: { id: book.id },
            data: { salesCount: { increment: item.quantity } },
          });
          continue;
        }

        const reservedRelease =
          freshPayment.order.stockReleasedAt === null
            ? Math.min(book.reservedQty, item.quantity)
            : 0;

        const newStockQty = Math.max(0, book.stockQty - item.quantity);
        await tx.book.update({
          where: { id: book.id },
          data: {
            stockQty: newStockQty,
            reservedQty: { decrement: reservedRelease },
            salesCount: { increment: item.quantity },
          },
        });

        await tx.stockMovement.create({
          data: {
            bookId: book.id,
            orderId: freshPayment.orderId,
            type: "OUT",
            quantityDelta: -item.quantity,
            previousQty: book.stockQty,
            newQty: newStockQty,
            reason: `Vente confirmée (${freshPayment.order.orderNumber})`,
          },
        });
      }

      // Record coupon usage atomically if coupon was used
      if (freshPayment.order.couponCode) {
        const coupon = await tx.coupon.findUnique({
          where: { code: freshPayment.order.couponCode },
        });
        if (coupon) {
          const existingUsage = await tx.couponUsage.findUnique({
            where: {
              couponId_orderId: {
                couponId: coupon.id,
                orderId: freshPayment.orderId,
              },
            },
          });
          if (!existingUsage) {
            await tx.couponUsage.create({
              data: {
                couponId: coupon.id,
                orderId: freshPayment.orderId,
                userId: freshPayment.order.userId,
                customerEmail: freshPayment.order.customerEmail,
                discountMinor: freshPayment.order.discountMinor,
              },
            });
            await tx.coupon.update({
              where: { id: coupon.id },
              data: { usedCount: { increment: 1 } },
            });
          }
        }
      }

      // Update shipment timeline
      const shipment = await tx.shipment.findFirst({
        where: { orderId: freshPayment.orderId },
      });
      if (shipment) {
        const prevHistory = Array.isArray(shipment.history)
          ? (shipment.history as unknown[])
          : [];
        await tx.shipment.update({
          where: { id: shipment.id },
          data: {
            status: "PREPARING",
            history: [
              ...prevHistory,
              {
                status: "PREPARING",
                label: "Paiement confirmé — Préparation en cours",
                timestamp: now.toISOString(),
              },
            ] as unknown as Prisma.InputJsonValue,
          },
        });
      }
    } else if (params.status === "FAILED" || params.status === "CANCELLED") {
      // Release reserved stock if payment failed/cancelled
      if (freshPayment.order.stockReleasedAt === null) {
        await tx.order.update({
          where: { id: freshPayment.orderId },
          data: {
            paymentStatus: params.status,
            orderStatus:
              params.status === "CANCELLED" ? "CANCELLED" : "PENDING_PAYMENT",
            stockReleasedAt: now,
          },
        });

        for (const item of freshPayment.order.items) {
          if (!item.bookId) continue;
          const book = await tx.book.findUnique({ where: { id: item.bookId } });
          if (!book || !book.manageStock) continue;
          const decrementBy = Math.min(book.reservedQty, item.quantity);
          if (decrementBy > 0) {
            await tx.book.update({
              where: { id: book.id },
              data: { reservedQty: { decrement: decrementBy } },
            });
            await tx.stockMovement.create({
              data: {
                bookId: book.id,
                orderId: freshPayment.orderId,
                type: "RELEASE",
                quantityDelta: decrementBy,
                previousQty: book.stockQty - book.reservedQty,
                newQty: book.stockQty - (book.reservedQty - decrementBy),
                reason: `Libération suite paiement ${params.status} (${freshPayment.order.orderNumber})`,
              },
            });
          }
        }
      } else {
        await tx.order.update({
          where: { id: freshPayment.orderId },
          data: { paymentStatus: params.status },
        });
      }
    } else if (params.status === "REFUNDED") {
      await tx.order.update({
        where: { id: freshPayment.orderId },
        data: {
          paymentStatus: "REFUNDED",
          orderStatus: "REFUNDED",
        },
      });
    }

    await tx.paymentWebhook.create({
      data: {
        paymentId: freshPayment.id,
        provider: params.provider,
        eventId: params.eventId,
        signature: params.signature,
        signatureValid: true,
        payload: params.rawPayload as object,
        status: "PROCESSED",
        processedAt: now,
      },
    });

    return {
      duplicate: false,
      confirmed: params.status === "SUCCESS",
      order: freshPayment.order,
    };
  });

  if (outcome.confirmed) {
    void sendPaymentConfirmedEmail({
      to: outcome.order.customerEmail,
      customerName: `${outcome.order.customerFirstName} ${outcome.order.customerLastName}`,
      orderNumber: outcome.order.orderNumber,
      totalMinor: outcome.order.totalMinor,
    });
  }

  return {
    processed: true,
    status: outcome.duplicate ? ("IGNORED_DUPLICATE" as const) : ("PROCESSED" as const),
  };
}
