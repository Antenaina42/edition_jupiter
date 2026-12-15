import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { logAdminAction, requireAdmin, verifySameOrigin } from "@/lib/auth";
import { PERMISSIONS } from "@/lib/constants";
import { stockAdjustmentSchema } from "@/lib/validation";
import { getClientIp } from "@/lib/rate-limit";

export async function GET() {
  const { errorResponse } = await requireAdmin(PERMISSIONS.STOCK_MANAGE);
  if (errorResponse) return errorResponse;

  const [books, movements] = await Promise.all([
    prisma.book.findMany({
      where: { deletedAt: null },
      orderBy: [{ manageStock: "desc" }, { stockQty: "asc" }],
      select: {
        id: true,
        title: true,
        isbn: true,
        manageStock: true,
        stockQty: true,
        reservedQty: true,
        lowStockThreshold: true,
        coverImageUrl: true,
      },
    }),
    prisma.stockMovement.findMany({
      orderBy: { createdAt: "desc" },
      take: 60,
      include: {
        book: { select: { title: true } },
        createdBy: { select: { firstName: true, lastName: true } },
      },
    }),
  ]);

  return NextResponse.json({ books, movements });
}

export async function POST(request: Request) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Origine non autorisée." }, { status: 403 });
  }

  const { user, errorResponse } = await requireAdmin(PERMISSIONS.STOCK_MANAGE);
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json();
    const parsed = stockAdjustmentSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Données invalides." },
        { status: 400 }
      );
    }

    const { bookId, type, quantity, reason } = parsed.data;
    const book = await prisma.book.findFirst({ where: { id: bookId, deletedAt: null } });
    if (!book) {
      return NextResponse.json({ error: "Livre introuvable." }, { status: 404 });
    }

    let delta = quantity;
    if (type === "IN") {
      delta = Math.abs(quantity);
    } else if (type === "OUT") {
      delta = -Math.abs(quantity);
    }

    const newQty = book.stockQty + delta;
    if (newQty < book.reservedQty) {
      return NextResponse.json(
        {
          error: `Impossible de descendre en dessous du stock réservé (${book.reservedQty}).`,
        },
        { status: 400 }
      );
    }

    const updated = await prisma.$transaction(async (tx) => {
      const b = await tx.book.update({
        where: { id: bookId },
        data: { stockQty: newQty },
      });
      await tx.stockMovement.create({
        data: {
          bookId,
          type,
          quantityDelta: delta,
          previousQty: book.stockQty,
          newQty,
          reason,
          createdById: user.id,
        },
      });
      return b;
    });

    await logAdminAction({
      adminUserId: user.id,
      action: "STOCK_MOVEMENT",
      entityType: "Book",
      entityId: bookId,
      details: { type, delta, newQty, reason },
      ipAddress: getClientIp(request.headers),
    });

    return NextResponse.json({ book: updated });
  } catch (err) {
    console.error("[API admin stocks POST]", err);
    return NextResponse.json(
      { error: "Erreur lors de l'ajustement du stock." },
      { status: 500 }
    );
  }
}
