import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAvailableBookQuantity } from "@/lib/constants";

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const book = await prisma.book.findFirst({
      where: { slug, status: "PUBLISHED", deletedAt: null },
      include: {
        author: true,
        category: true,
        images: { orderBy: { sortOrder: "asc" } },
      },
    });

    if (!book) {
      return NextResponse.json({ error: "Livre introuvable." }, { status: 404 });
    }

    const [similarBooks, sameAuthorBooks] = await Promise.all([
      prisma.book.findMany({
        where: {
          categoryId: book.categoryId,
          id: { not: book.id },
          status: "PUBLISHED",
          deletedAt: null,
        },
        take: 4,
        orderBy: { salesCount: "desc" },
        include: {
          author: { select: { id: true, name: true, slug: true } },
          category: { select: { id: true, name: true, slug: true } },
        },
      }),
      prisma.book.findMany({
        where: {
          authorId: book.authorId,
          id: { not: book.id },
          status: "PUBLISHED",
          deletedAt: null,
        },
        take: 4,
        include: {
          author: { select: { id: true, name: true, slug: true } },
          category: { select: { id: true, name: true, slug: true } },
        },
      }),
    ]);

    return NextResponse.json({
      book: {
        ...book,
        availableQty: getAvailableBookQuantity(book),
      },
      similarBooks,
      sameAuthorBooks,
    });
  } catch (err) {
    console.error("[API book detail]", err);
    return NextResponse.json(
      { error: "Erreur lors du chargement de la fiche livre." },
      { status: 500 }
    );
  }
}
