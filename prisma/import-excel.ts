import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { slugify } from "../src/lib/constants";
import {
  COHERENT_CATEGORIES,
  INACTIVE_LEGACY_CATEGORY_SLUGS,
  loadNormalizedExcelBooks,
} from "./catalog-data";
import { prepareAllBookCovers } from "./prepare-covers";

const prisma = new PrismaClient();

async function main() {
  console.log("1. Préparation et optimisation des couvertures...");
  const coverMap = await prepareAllBookCovers();
  const books = loadNormalizedExcelBooks();
  console.log(`2. Chargement de ${books.length} ouvrages depuis Excel.`);

  // 2a. Upsert coherent categories and deactivate empty legacy categories
  const categoryIdBySlug = new Map<string, string>();
  for (const cat of COHERENT_CATEGORIES) {
    const saved = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {
        name: cat.name,
        description: cat.description,
        displayOrder: cat.displayOrder,
        imageUrl: cat.imageUrl,
        isActive: cat.isActive,
        deletedAt: null,
      },
      create: {
        slug: cat.slug,
        name: cat.name,
        description: cat.description,
        displayOrder: cat.displayOrder,
        imageUrl: cat.imageUrl,
        isActive: cat.isActive,
      },
    });
    categoryIdBySlug.set(cat.slug, saved.id);
  }

  await prisma.category.updateMany({
    where: { slug: { in: INACTIVE_LEGACY_CATEGORY_SLUGS } },
    data: { isActive: false },
  });

  // 2b. Retire legacy unpriced/sandbox demo items cleanly so the catalog contains real books only
  const archivedDemos = await prisma.book.updateMany({
    where: { isDemo: true, deletedAt: null },
    data: { status: "DRAFT", deletedAt: new Date() },
  });
  console.log(`   Fiches démo archivées : ${archivedDemos.count}`);

  // 2c. Upsert all authors & books cleanly with print-on-demand (manageStock: false)
  const usedSlugs = new Set<string>();
  let importedCount = 0;

  for (const book of books) {
    const categoryId = categoryIdBySlug.get(book.categorySlug);
    if (!categoryId) {
      throw new Error(`Catégorie inconnue : ${book.categorySlug}`);
    }

    const authorSlug = slugify(book.authorName) || "collectif-editorial";
    const author = await prisma.author.upsert({
      where: { slug: authorSlug },
      update: { name: book.authorName },
      create: { slug: authorSlug, name: book.authorName },
    });

    let candidateSlug = slugify(book.title) || book.code.toLowerCase();
    if (usedSlugs.has(candidateSlug)) {
      candidateSlug = `${candidateSlug}-${book.code.toLowerCase()}`;
    }
    usedSlugs.add(candidateSlug);

    const coverAsset = coverMap.get(book.code);
    if (!coverAsset) {
      throw new Error(`Couverture introuvable après préparation pour ${book.code}`);
    }

    const existingBook = await prisma.book.findUnique({
      where: { slug: candidateSlug },
      select: { id: true, coverImageUrl: true },
    });

    // Preserve manual custom upload (e.g. Père Riche Père Pauvre) while enriching metadata & pricing
    const finalCoverUrl =
      existingBook?.coverImageUrl?.startsWith("/uploads/custom/")
        ? existingBook.coverImageUrl
        : coverAsset.coverImageUrl;

    const seoTitle = `${book.title} — ${book.authorName} | Maison d'Édition Jupiter`.slice(
      0,
      250
    );
    const seoDescription = book.shortDescription.slice(0, 315);

    const saved = await prisma.book.upsert({
      where: { slug: candidateSlug },
      update: {
        title: book.title,
        subtitle: book.subtitle,
        authorId: author.id,
        categoryId,
        publisher: "Maison d'Édition Jupiter",
        language: book.language,
        format: book.format,
        shortDescription: book.shortDescription,
        description: book.description,
        priceMinor: book.priceMinor,
        manageStock: false,
        stockQty: 0,
        reservedQty: 0,
        lowStockThreshold: 0,
        coverImageUrl: finalCoverUrl,
        status: "PUBLISHED",
        isFeatured: book.isFeatured,
        isDemo: false,
        priceVerified: true,
        seoTitle,
        seoDescription,
        deletedAt: null,
        customFields: {
          catalogCode: book.code,
          collectionSheet: book.sheetName,
        },
      },
      create: {
        title: book.title,
        slug: candidateSlug,
        subtitle: book.subtitle,
        authorId: author.id,
        categoryId,
        publisher: "Maison d'Édition Jupiter",
        isbn: null,
        language: book.language,
        format: book.format,
        shortDescription: book.shortDescription,
        description: book.description,
        priceMinor: book.priceMinor,
        promoPriceMinor: null,
        manageStock: false,
        stockQty: 0,
        reservedQty: 0,
        lowStockThreshold: 0,
        coverImageUrl: finalCoverUrl,
        status: "PUBLISHED",
        isFeatured: book.isFeatured,
        isDemo: false,
        priceVerified: true,
        seoTitle,
        seoDescription,
        customFields: {
          catalogCode: book.code,
          collectionSheet: book.sheetName,
        },
      },
    });

    if (coverAsset.galleryUrls.length > 0) {
      await prisma.bookImage.deleteMany({ where: { bookId: saved.id } });
      await prisma.bookImage.createMany({
        data: coverAsset.galleryUrls.map((url, idx) => ({
          bookId: saved.id,
          imageUrl: url,
          altText: `${book.title} — Couverture complète`,
          sortOrder: idx,
        })),
      });
    }

    importedCount += 1;
  }

  // Ensure every published book uses print-on-demand mode by default
  const podUpdated = await prisma.book.updateMany({
    where: { deletedAt: null },
    data: { manageStock: false },
  });

  console.log(`3. Import terminé : ${importedCount} livres importés/mis à jour.`);
  console.log(`   Total livres en mode fabrication à la commande : ${podUpdated.count}`);
}

main()
  .catch((err) => {
    console.error("Erreur import Excel :", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
