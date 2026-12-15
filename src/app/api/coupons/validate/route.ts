import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { calculateCouponDiscount, getEffectiveBookPrice } from "@/lib/orders";
import { verifySameOrigin } from "@/lib/auth";

const validateSchema = z.object({
  code: z.string().trim().min(1),
  items: z.array(
    z.object({
      bookId: z.string().min(1),
      quantity: z.coerce.number().int().min(1),
    })
  ),
});

export async function POST(request: Request) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Origine non autorisée." }, { status: 403 });
  }

  try {
    const body = await request.json();
    const parsed = validateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Code promo invalide." }, { status: 400 });
    }

    const coupon = await prisma.coupon.findUnique({
      where: { code: parsed.data.code.toUpperCase() },
    });
    if (!coupon) {
      return NextResponse.json(
        { error: "Code promotionnel introuvable." },
        { status: 404 }
      );
    }

    const books = await prisma.book.findMany({
      where: {
        id: { in: parsed.data.items.map((i) => i.bookId) },
        status: "PUBLISHED",
        deletedAt: null,
      },
    });
    const bookMap = new Map(books.map((b) => [b.id, b]));

    let subtotalMinor = 0;
    const pricedItems: { bookId: string; lineTotalMinor: number }[] = [];
    for (const item of parsed.data.items) {
      const book = bookMap.get(item.bookId);
      if (!book) continue;
      const price = getEffectiveBookPrice(book);
      if (price === null) continue;
      const lineTotalMinor = price * item.quantity;
      subtotalMinor += lineTotalMinor;
      pricedItems.push({ bookId: book.id, lineTotalMinor });
    }

    const result = calculateCouponDiscount({
      coupon,
      items: pricedItems,
      subtotalMinor,
    });

    if (!result.valid) {
      return NextResponse.json(
        { error: result.reason || "Code promotionnel non applicable." },
        { status: 400 }
      );
    }

    return NextResponse.json({
      valid: true,
      code: coupon.code,
      discountMinor: result.discountMinor,
      description: coupon.description,
    });
  } catch (err) {
    console.error("[API coupons validate]", err);
    return NextResponse.json(
      { error: "Erreur lors de la vérification du code." },
      { status: 500 }
    );
  }
}
