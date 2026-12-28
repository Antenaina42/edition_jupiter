import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { logAdminAction, requireAdmin, verifySameOrigin } from "@/lib/auth";
import { ORDER_STATUS_LABELS, PERMISSIONS } from "@/lib/constants";
import { getClientIp } from "@/lib/rate-limit";

const updateOrderSchema = z.object({
  orderStatus: z
    .enum([
      "PENDING_PAYMENT",
      "PAYMENT_CONFIRMED",
      "PREPARING",
      "SHIPPED",
      "DELIVERED",
      "CANCELLED",
      "REFUNDED",
    ])
    .optional(),
  shipmentStatus: z
    .enum([
      "PENDING",
      "PREPARING",
      "IN_TRANSIT",
      "READY_FOR_PICKUP",
      "DELIVERED",
      "RETURNED",
    ])
    .optional(),
  carrierName: z.string().trim().max(120).optional(),
  trackingNumber: z.string().trim().max(120).optional(),
  notes: z.string().trim().max(500).optional(),
  customerFirstName: z.string().trim().min(2).max(80).optional(),
  customerLastName: z.string().trim().min(2).max(80).optional(),
  customerPhone: z.string().trim().min(6).max(30).optional(),
  shippingAddress: z.string().trim().min(3).max(300).optional(),
  shippingCity: z.string().trim().min(2).max(100).optional(),
  shippingRegion: z.string().trim().min(2).max(100).optional(),
  deliveryNotes: z.string().trim().max(600).nullable().optional(),
});

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { errorResponse } = await requireAdmin(PERMISSIONS.ORDERS_READ);
  if (errorResponse) return errorResponse;

  const { id } = await context.params;
  const order = await prisma.order.findUnique({
    where: { id },
    include: {
      items: true,
      payments: { include: { webhooks: true } },
      shipments: true,
      deliveryZone: true,
    },
  });
  if (!order) {
    return NextResponse.json({ error: "Commande introuvable." }, { status: 404 });
  }
  return NextResponse.json({ order });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Origine non autorisée." }, { status: 403 });
  }

  const { user, errorResponse } = await requireAdmin(PERMISSIONS.ORDERS_UPDATE);
  if (errorResponse) return errorResponse;

  try {
    const { id } = await context.params;
    const body = await request.json();
    const parsed = updateOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Données invalides." }, { status: 400 });
    }

    const order = await prisma.order.findUnique({
      where: { id },
      include: { items: true, shipments: true },
    });
    if (!order) {
      return NextResponse.json({ error: "Commande introuvable." }, { status: 404 });
    }

    const d = parsed.data;
    const now = new Date();

    // Prevent falsely marking an unpaid order as PAYMENT_CONFIRMED/SHIPPED/DELIVERED without verified payment
    if (
      (d.orderStatus === "PAYMENT_CONFIRMED" ||
        d.orderStatus === "PREPARING" ||
        d.orderStatus === "SHIPPED" ||
        d.orderStatus === "DELIVERED") &&
      order.paymentStatus !== "SUCCESS"
    ) {
      return NextResponse.json(
        {
          error:
            "Impossible de préparer ou expédier une commande dont le paiement n'est pas confirmé par le fournisseur.",
        },
        { status: 400 }
      );
    }

    const updated = await prisma.$transaction(async (tx) => {
      if (d.orderStatus === "CANCELLED" && order.orderStatus !== "CANCELLED") {
        // Release reserved stock if still pending
        if (order.stockReleasedAt === null && order.paymentStatus !== "SUCCESS") {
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
                  reason: `Annulation admin (${order.orderNumber})`,
                  createdById: user.id,
                },
              });
            }
          }
        }
      }

      const nextOrder = await tx.order.update({
        where: { id },
        data: {
          ...(d.orderStatus ? { orderStatus: d.orderStatus } : {}),
          ...(d.customerFirstName !== undefined
            ? { customerFirstName: d.customerFirstName }
            : {}),
          ...(d.customerLastName !== undefined
            ? { customerLastName: d.customerLastName }
            : {}),
          ...(d.customerPhone !== undefined
            ? { customerPhone: d.customerPhone }
            : {}),
          ...(d.shippingAddress !== undefined
            ? { shippingAddress: d.shippingAddress }
            : {}),
          ...(d.shippingCity !== undefined ? { shippingCity: d.shippingCity } : {}),
          ...(d.shippingRegion !== undefined
            ? { shippingRegion: d.shippingRegion }
            : {}),
          ...(d.deliveryNotes !== undefined
            ? { deliveryNotes: d.deliveryNotes }
            : {}),
          ...(d.orderStatus === "SHIPPED" && !order.shippedAt ? { shippedAt: now } : {}),
          ...(d.orderStatus === "DELIVERED" && !order.deliveredAt ? { deliveredAt: now } : {}),
          ...(d.orderStatus === "CANCELLED"
            ? { cancelledAt: now, stockReleasedAt: order.stockReleasedAt ?? now }
            : {}),
        },
      });

      const shipment = order.shipments[0];
      if (shipment) {
        const prevHist = Array.isArray(shipment.history)
          ? (shipment.history as unknown[])
          : [];
        const newEventStatus = d.shipmentStatus || d.orderStatus || shipment.status;
        const label =
          d.orderStatus && ORDER_STATUS_LABELS[d.orderStatus]
            ? ORDER_STATUS_LABELS[d.orderStatus]
            : "Mise à jour de l'expédition";
        await tx.shipment.update({
          where: { id: shipment.id },
          data: {
            ...(d.shipmentStatus ? { status: d.shipmentStatus } : {}),
            ...(d.carrierName !== undefined ? { carrierName: d.carrierName } : {}),
            ...(d.trackingNumber !== undefined ? { trackingNumber: d.trackingNumber } : {}),
            ...(d.notes !== undefined ? { notes: d.notes } : {}),
            updatedById: user.id,
            history: [
              ...prevHist,
              {
                status: newEventStatus,
                label: d.trackingNumber
                  ? `${label} (Suivi : ${d.trackingNumber})`
                  : label,
                timestamp: now.toISOString(),
              },
            ] as unknown as Prisma.InputJsonValue,
          },
        });
      }

      return nextOrder;
    });

    await logAdminAction({
      adminUserId: user.id,
      action: "ORDER_UPDATE",
      entityType: "Order",
      entityId: id,
      details: { orderStatus: d.orderStatus, trackingNumber: d.trackingNumber },
      ipAddress: getClientIp(request.headers),
    });

    return NextResponse.json({ order: updated });
  } catch (err) {
    console.error("[API admin order PATCH]", err);
    return NextResponse.json(
      { error: "Erreur lors de la mise à jour de la commande." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Origine non autorisée." }, { status: 403 });
  }

  const { user, errorResponse } = await requireAdmin(PERMISSIONS.ORDERS_UPDATE);
  if (errorResponse) return errorResponse;

  try {
    const { id } = await context.params;
    const order = await prisma.order.findUnique({
      where: { id },
      include: { items: true },
    });
    if (!order) {
      return NextResponse.json({ error: "Commande introuvable." }, { status: 404 });
    }

    if (
      order.paymentStatus === "SUCCESS" &&
      order.orderStatus !== "CANCELLED" &&
      order.orderStatus !== "REFUNDED"
    ) {
      return NextResponse.json(
        {
          error:
            "Annulez ou remboursez d'abord cette commande payée avant de la supprimer.",
        },
        { status: 400 }
      );
    }

    await prisma.$transaction(async (tx) => {
      if (order.stockReleasedAt === null && order.paymentStatus !== "SUCCESS") {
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
          }
        }
      }
      await tx.order.delete({ where: { id } });
    });

    await logAdminAction({
      adminUserId: user.id,
      action: "ORDER_DELETE",
      entityType: "Order",
      entityId: id,
      details: { orderNumber: order.orderNumber },
      ipAddress: getClientIp(request.headers),
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[API admin order DELETE]", err);
    return NextResponse.json(
      { error: "Erreur lors de la suppression de la commande." },
      { status: 500 }
    );
  }
}
