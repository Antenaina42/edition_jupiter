import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser, isAdminRole } from "@/lib/auth";
import { hasGuestOrderAccess } from "@/lib/order-access";
import { releaseExpiredReservations } from "@/lib/orders";

export async function GET(
  _request: Request,
  context: { params: Promise<{ orderNumber: string }> }
) {
  try {
    await releaseExpiredReservations();
    const { orderNumber } = await context.params;

    const order = await prisma.order.findUnique({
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
            status: true,
            checkoutUrl: true,
            errorMessage: true,
            verifiedAt: true,
          },
        },
      },
    });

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

    return NextResponse.json({ order });
  } catch (err) {
    console.error("[API order status GET]", err);
    return NextResponse.json(
      { error: "Erreur lors de la consultation de la commande." },
      { status: 500 }
    );
  }
}
