import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUser, verifySameOrigin } from "@/lib/auth";

export async function GET() {
  const { user, errorResponse } = await requireUser();
  if (errorResponse) return errorResponse;

  const favorites = await prisma.favorite.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    include: {
      book: {
        include: {
          author: true,
          category: true,
        },
      },
    },
  });

  return NextResponse.json({ favorites });
}

export async function POST(request: Request) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Origine non autorisée." }, { status: 403 });
  }

  const { user, errorResponse } = await requireUser();
  if (errorResponse) return errorResponse;

  try {
    const { bookId } = (await request.json()) as { bookId?: string };
    if (!bookId) {
      return NextResponse.json({ error: "Livre requis." }, { status: 400 });
    }

    const existing = await prisma.favorite.findUnique({
      where: { userId_bookId: { userId: user.id, bookId } },
    });

    if (existing) {
      await prisma.favorite.delete({ where: { id: existing.id } });
      return NextResponse.json({ favorited: false });
    }

    await prisma.favorite.create({
      data: { userId: user.id, bookId },
    });
    return NextResponse.json({ favorited: true });
  } catch (err) {
    console.error("[API account favorites]", err);
    return NextResponse.json(
      { error: "Erreur lors de la mise à jour des favoris." },
      { status: 500 }
    );
  }
}
