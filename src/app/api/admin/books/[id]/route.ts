import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { logAdminAction, requireAdmin, verifySameOrigin } from "@/lib/auth";
import { PERMISSIONS, slugify } from "@/lib/constants";
import { bookPayloadSchema } from "@/lib/validation";
import { getClientIp } from "@/lib/rate-limit";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { errorResponse } = await requireAdmin(PERMISSIONS.BOOKS_READ);
  if (errorResponse) return errorResponse;

  const { id } = await context.params;
  const book = await prisma.book.findFirst({
    where: { id, deletedAt: null },
    include: { author: true, category: true, images: { orderBy: { sortOrder: "asc" } } },
  });
  if (!book) {
    return NextResponse.json({ error: "Livre introuvable." }, { status: 404 });
  }
  return NextResponse.json({ book });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Origine non autorisée." }, { status: 403 });
  }

  const { user, errorResponse } = await requireAdmin(PERMISSIONS.BOOKS_WRITE);
  if (errorResponse) return errorResponse;

  try {
    const { id } = await context.params;
    const existing = await prisma.book.findFirst({ where: { id, deletedAt: null } });
    if (!existing) {
      return NextResponse.json({ error: "Livre introuvable." }, { status: 404 });
    }

    const body = await request.json();
    const parsed = bookPayloadSchema.partial().safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Données invalides." },
        { status: 400 }
      );
    }

    const d = parsed.data;
    let authorId = existing.authorId;
    if (d.authorName) {
      const authorSlug = slugify(d.authorName) || `auteur-${Date.now()}`;
      const author = await prisma.author.upsert({
        where: { slug: authorSlug },
        update: { name: d.authorName },
        create: { slug: authorSlug, name: d.authorName },
      });
      authorId = author.id;
    }

    const updated = await prisma.$transaction(async (tx) => {
      if (d.galleryUrls) {
        await tx.bookImage.deleteMany({ where: { bookId: id } });
      }

      const nextManageStock =
        d.manageStock !== undefined ? d.manageStock : existing.manageStock;
      const nextStock = d.stockQty !== undefined ? d.stockQty : existing.stockQty;
      if (nextManageStock && d.stockQty !== undefined && d.stockQty !== existing.stockQty) {
        await tx.stockMovement.create({
          data: {
            bookId: id,
            type: "ADJUSTMENT",
            quantityDelta: d.stockQty - existing.stockQty,
            previousQty: existing.stockQty,
            newQty: d.stockQty,
            reason: "Mise à jour manuelle depuis la fiche livre",
            createdById: user.id,
          },
        });
      }

      const finalPrice = d.priceMinor !== undefined ? d.priceMinor : existing.priceMinor;

      return tx.book.update({
        where: { id },
        data: {
          title: d.title ?? existing.title,
          slug: d.slug ? slugify(d.slug) : existing.slug,
          subtitle: d.subtitle !== undefined ? d.subtitle : existing.subtitle,
          authorId,
          categoryId: d.categoryId ?? existing.categoryId,
          publisher: d.publisher ?? existing.publisher,
          isbn: d.isbn !== undefined ? d.isbn || null : existing.isbn,
          language: d.language ?? existing.language,
          pages: d.pages !== undefined ? d.pages : existing.pages,
          format: d.format !== undefined ? d.format : existing.format,
          publishedDate:
            d.publishedDate !== undefined
              ? d.publishedDate
                ? new Date(d.publishedDate)
                : null
              : existing.publishedDate,
          shortDescription:
            d.shortDescription !== undefined
              ? d.shortDescription
              : existing.shortDescription,
          description:
            d.description !== undefined ? d.description : existing.description,
          purchasePriceMinor:
            d.purchasePriceMinor !== undefined
              ? d.purchasePriceMinor
              : existing.purchasePriceMinor,
          priceMinor: finalPrice,
          promoPriceMinor:
            d.promoPriceMinor !== undefined
              ? d.promoPriceMinor
              : existing.promoPriceMinor,
          manageStock: nextManageStock,
          stockQty: nextStock,
          lowStockThreshold: d.lowStockThreshold ?? existing.lowStockThreshold,
          coverImageUrl: d.coverImageUrl ?? existing.coverImageUrl,
          coverSpreadUrl:
            d.coverSpreadUrl !== undefined
              ? d.coverSpreadUrl
              : existing.coverSpreadUrl,
          spineImageUrl:
            d.spineImageUrl !== undefined
              ? d.spineImageUrl
              : existing.spineImageUrl,
          backCoverImageUrl:
            d.backCoverImageUrl !== undefined
              ? d.backCoverImageUrl
              : existing.backCoverImageUrl,
          previewPdfUrl:
            d.previewPdfUrl !== undefined
              ? d.previewPdfUrl
              : existing.previewPdfUrl,
          catalogType: d.catalogType ?? existing.catalogType,
          status: d.status ?? existing.status,
          isFeatured: d.isFeatured ?? existing.isFeatured,
          isDemo: d.isDemo ?? existing.isDemo,
          priceVerified:
            d.priceVerified !== undefined
              ? d.priceVerified
              : finalPrice !== null && finalPrice > 0,
          seoTitle: d.seoTitle !== undefined ? d.seoTitle : existing.seoTitle,
          seoDescription:
            d.seoDescription !== undefined
              ? d.seoDescription
              : existing.seoDescription,
          customFields:
            d.customFields !== undefined
              ? (d.customFields as object)
              : undefined,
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
    });

    await logAdminAction({
      adminUserId: user.id,
      action: "BOOK_UPDATE",
      entityType: "Book",
      entityId: id,
      details: { title: updated.title },
      ipAddress: getClientIp(request.headers),
    });

    return NextResponse.json({ book: updated });
  } catch (err) {
    console.error("[API admin book PATCH]", err);
    return NextResponse.json(
      { error: "Erreur lors de la modification du livre." },
      { status: 400 }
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

  const { user, errorResponse } = await requireAdmin(PERMISSIONS.BOOKS_DELETE);
  if (errorResponse) return errorResponse;

  const { id } = await context.params;
  await prisma.book.update({
    where: { id },
    data: { deletedAt: new Date(), status: "DRAFT" },
  });

  await logAdminAction({
    adminUserId: user.id,
    action: "BOOK_DELETE",
    entityType: "Book",
    entityId: id,
    ipAddress: getClientIp(request.headers),
  });

  return NextResponse.json({ ok: true });
}
