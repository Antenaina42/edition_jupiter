import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";

export async function GET() {
  const { user, errorResponse } = await requireUser();
  if (errorResponse) return errorResponse;

  try {
    const orders = await prisma.order.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      include: {
        items: true,
        shipments: { orderBy: { createdAt: "desc" }, take: 1 },
        payments: {
          orderBy: { createdAt: "desc" },
          take: 1,
          select: {
            id: true,
            provider: true,
            method: true,
            transactionRef: true,
            status: true,
            checkoutUrl: true,
            verifiedAt: true,
            createdAt: true,
          },
        },
      },
    });

    return NextResponse.json({ orders });
  } catch (err) {
    console.error("[API account orders]", err);
    return NextResponse.json(
      { error: "Erreur lors du chargement des commandes." },
      { status: 500 }
    );
  }
}
