import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { logAdminAction, requireAdmin, verifySameOrigin } from "@/lib/auth";
import { PERMISSIONS, slugify } from "@/lib/constants";
import { bookPayloadSchema } from "@/lib/validation";
import { getClientIp } from "@/lib/rate-limit";

export async function GET(request: Request) {
  const { errorResponse } = await requireAdmin(PERMISSIONS.BOOKS_READ);
  if (errorResponse) return errorResponse;

  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q")?.trim() || "";
  const status = searchParams.get("status")?.trim() || "";
  const catalogType = searchParams.get("catalogType")?.trim() || "";

  const books = await prisma.book.findMany({
    where: {
      deletedAt: null,
      ...(status === "DRAFT" || status === "PUBLISHED" ? { status } : {}),
      ...(catalogType === "JUPITER_EDITION" ||
      catalogType === "LIBRARY_SELECTION"
        ? { catalogType }
        : {}),
      ...(q
        ? {
            OR: [
              { title: { contains: q } },
              { isbn: { contains: q } },
              { author: { name: { contains: q } } },
            ],
          }
        : {}),
    },
    orderBy: { createdAt: "desc" },
    include: {
      author: true,
      category: true,
      images: { orderBy: { sortOrder: "asc" } },
    },
  });

  return NextResponse.json({ books });
}

export async function POST(request: Request) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Origine non autorisée." }, { status: 403 });
  }

  const { user, errorResponse } = await requireAdmin(PERMISSIONS.BOOKS_WRITE);
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json();
    const parsed = bookPayloadSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Données invalides." },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const baseSlug = slugify(d.slug || d.title) || `livre-${Date.now()}`;
    const existingSlug = await prisma.book.findUnique({ where: { slug: baseSlug } });
    const finalSlug = existingSlug ? `${baseSlug}-${Date.now().toString().slice(-5)}` : baseSlug;

    const authorSlug = slugify(d.authorName) || `auteur-${Date.now()}`;
    const author = await prisma.author.upsert({
      where: { slug: authorSlug },
      update: { name: d.authorName },
      create: { slug: authorSlug, name: d.authorName },
    });

    const book = await prisma.$transaction(async (tx) => {
      const created = await tx.book.create({
        data: {
          title: d.title,
          slug: finalSlug,
          subtitle: d.subtitle || null,
          authorId: author.id,
          categoryId: d.categoryId,
          publisher: d.publisher,
          isbn: d.isbn || null,
          language: d.language,
          pages: d.pages ?? null,
          format: d.format || null,
          publishedDate: d.publishedDate ? new Date(d.publishedDate) : null,
          shortDescription: d.shortDescription || null,
          description: d.description || null,
          purchasePriceMinor: d.purchasePriceMinor ?? null,
          priceMinor: d.priceMinor ?? null,
          promoPriceMinor: d.promoPriceMinor ?? null,
          manageStock: d.manageStock,
          stockQty: d.stockQty,
          lowStockThreshold: d.lowStockThreshold,
          coverImageUrl: d.coverImageUrl,
          coverSpreadUrl: d.coverSpreadUrl || null,
          spineImageUrl: d.spineImageUrl || null,
          backCoverImageUrl: d.backCoverImageUrl || null,
          previewPdfUrl: d.previewPdfUrl || null,
          catalogType: d.catalogType,
          status: d.status,
          isFeatured: d.isFeatured,
          isDemo: d.isDemo,
          priceVerified: d.priceMinor !== null && d.priceMinor !== undefined && d.priceMinor > 0 ? d.priceVerified : false,
          seoTitle: d.seoTitle || null,
          seoDescription: d.seoDescription || null,
          customFields: d.customFields ? (d.customFields as object) : undefined,
          images: d.galleryUrls?.length
            ? {
                create: d.galleryUrls.map((url, idx) => ({
                  imageUrl: url,
                  sortOrder: idx,
                })),
              }
            : undefined,
        },
        include: { author: true, category: true, images: true },
      });

      if (d.manageStock && d.stockQty > 0) {
        await tx.stockMovement.create({
          data: {
            bookId: created.id,
            type: "IN",
            quantityDelta: d.stockQty,
            previousQty: 0,
            newQty: d.stockQty,
            reason: "Stock initial à la création de l'ouvrage",
            createdById: user.id,
          },
        });
      }

      return created;
    });

    await logAdminAction({
      adminUserId: user.id,
      action: "BOOK_CREATE",
      entityType: "Book",
      entityId: book.id,
      details: { title: book.title },
      ipAddress: getClientIp(request.headers),
    });

    return NextResponse.json({ book }, { status: 201 });
  } catch (err) {
    console.error("[API admin books POST]", err);
    return NextResponse.json(
      { error: "Erreur lors de la création du livre (vérifiez ISBN/Slug uniques)." },
      { status: 400 }
    );
  }
}
