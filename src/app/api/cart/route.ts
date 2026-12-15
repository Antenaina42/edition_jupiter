import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import crypto from "crypto";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSessionUser, verifySameOrigin } from "@/lib/auth";
import { getEffectiveBookPrice } from "@/lib/orders";
import { getAvailableBookQuantity } from "@/lib/constants";

const CART_COOKIE_NAME = "jupiter_cart_sid";

const cartUpdateSchema = z.object({
  items: z.array(
    z.object({
      bookId: z.string().min(1),
      quantity: z.coerce.number().int().min(1).max(50),
    })
  ),
  couponCode: z.string().trim().max(40).nullable().optional(),
});

async function resolveOrCreateCart(createIfMissing: boolean) {
  const user = await getSessionUser();
  const cookieStore = await cookies();
  let sessionToken = cookieStore.get(CART_COOKIE_NAME)?.value;
  let needsCookie = false;

  if (user) {
    let cart = await prisma.cart.findFirst({
      where: { userId: user.id },
      include: {
        items: {
          include: {
            book: { include: { author: true, category: true } },
          },
        },
      },
    });

    if (!cart && sessionToken) {
      const guestCart = await prisma.cart.findUnique({
        where: { sessionToken },
        include: { items: true },
      });
      if (guestCart && !guestCart.userId) {
        cart = await prisma.cart.update({
          where: { id: guestCart.id },
          data: { userId: user.id },
          include: {
            items: {
              include: { book: { include: { author: true, category: true } } },
            },
          },
        });
      }
    }

    if (!cart && createIfMissing) {
      sessionToken = sessionToken || crypto.randomUUID();
      needsCookie = true;
      cart = await prisma.cart.create({
        data: { userId: user.id, sessionToken },
        include: {
          items: {
            include: { book: { include: { author: true, category: true } } },
          },
        },
      });
    }

    return { cart, sessionToken, needsCookie };
  }

  let cart = sessionToken
    ? await prisma.cart.findUnique({
        where: { sessionToken },
        include: {
          items: {
            include: { book: { include: { author: true, category: true } } },
          },
        },
      })
    : null;

  if (!cart && createIfMissing) {
    sessionToken = crypto.randomUUID();
    needsCookie = true;
    cart = await prisma.cart.create({
      data: {
        sessionToken,
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      },
      include: {
        items: {
          include: { book: { include: { author: true, category: true } } },
        },
      },
    });
  }

  return { cart, sessionToken, needsCookie };
}

function serializeCart(
  cart: Awaited<ReturnType<typeof resolveOrCreateCart>>["cart"]
) {
  if (!cart) return { items: [], couponCode: null };
  return {
    id: cart.id,
    couponCode: cart.couponCode,
    items: cart.items
      .filter((i) => i.book && !i.book.deletedAt && i.book.status === "PUBLISHED")
      .map((i) => ({
        bookId: i.bookId,
        slug: i.book.slug,
        title: i.book.title,
        authorName: i.book.author.name,
        coverImageUrl: i.book.coverImageUrl,
        priceMinor: getEffectiveBookPrice(i.book),
        originalPriceMinor: i.book.priceMinor,
        availableQty: getAvailableBookQuantity(i.book),
        quantity: i.quantity,
      })),
  };
}

export async function GET() {
  try {
    const { cart } = await resolveOrCreateCart(false);
    return NextResponse.json({ cart: serializeCart(cart) });
  } catch (err) {
    console.error("[API cart GET]", err);
    return NextResponse.json(
      { error: "Erreur lors du chargement du panier." },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Origine non autorisée." }, { status: 403 });
  }

  try {
    const body = await request.json();
    const parsed = cartUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Panier invalide." }, { status: 400 });
    }

    const { cart, sessionToken, needsCookie } = await resolveOrCreateCart(true);
    if (!cart) {
      return NextResponse.json({ error: "Impossible de créer le panier." }, { status: 500 });
    }

    const validBooks = await prisma.book.findMany({
      where: {
        id: { in: parsed.data.items.map((i) => i.bookId) },
        status: "PUBLISHED",
        deletedAt: null,
      },
    });
    const bookMap = new Map(validBooks.map((b) => [b.id, b]));

    await prisma.$transaction(async (tx) => {
      await tx.cartItem.deleteMany({ where: { cartId: cart.id } });
      for (const reqItem of parsed.data.items) {
        const book = bookMap.get(reqItem.bookId);
        if (!book) continue;
        const unitPrice = getEffectiveBookPrice(book);
        if (unitPrice === null) continue;
        const available = getAvailableBookQuantity(book);
        if (available <= 0) continue;
        await tx.cartItem.create({
          data: {
            cartId: cart.id,
            bookId: book.id,
            quantity: Math.min(reqItem.quantity, available),
          },
        });
      }
      if (parsed.data.couponCode !== undefined) {
        await tx.cart.update({
          where: { id: cart.id },
          data: { couponCode: parsed.data.couponCode || null },
        });
      }
    });

    const refreshed = await prisma.cart.findUnique({
      where: { id: cart.id },
      include: {
        items: {
          include: { book: { include: { author: true, category: true } } },
        },
      },
    });

    const response = NextResponse.json({ cart: serializeCart(refreshed) });
    if (needsCookie && sessionToken) {
      response.cookies.set({
        name: CART_COOKIE_NAME,
        value: sessionToken,
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: 30 * 24 * 60 * 60,
      });
    }
    return response;
  } catch (err) {
    console.error("[API cart PUT]", err);
    return NextResponse.json(
      { error: "Erreur lors de la synchronisation du panier." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Origine non autorisée." }, { status: 403 });
  }
  try {
    const { cart } = await resolveOrCreateCart(false);
    if (cart) {
      await prisma.cartItem.deleteMany({ where: { cartId: cart.id } });
      await prisma.cart.update({ where: { id: cart.id }, data: { couponCode: null } });
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[API cart DELETE]", err);
    return NextResponse.json({ error: "Erreur suppression panier." }, { status: 500 });
  }
}
