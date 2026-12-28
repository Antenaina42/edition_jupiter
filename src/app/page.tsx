import React from "react";
import { prisma } from "@/lib/prisma";
import { getSiteSettings } from "@/lib/settings";
import { CinematicIntro } from "@/components/CinematicIntro";
import { HomeShowcase } from "@/components/home/HomeShowcase";
import { NewsletterForm } from "@/components/home/NewsletterForm";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const settings = await getSiteSettings();

  let jupiterEditionBooks: Parameters<typeof HomeShowcase>[0]["jupiterEditionBooks"] = [];
  let libraryBooks: Parameters<typeof HomeShowcase>[0]["libraryBooks"] = [];
  let bestSellers: Parameters<typeof HomeShowcase>[0]["bestSellers"] = [];
  let editorialBooks: Parameters<typeof HomeShowcase>[0]["editorialBooks"] = [];
  let categories: Parameters<typeof HomeShowcase>[0]["categories"] = [];
  let totalBooksCount = 0;
  let jupiterCount = 0;
  let libraryCount = 0;

  try {
    const [totalCount, jCount, lCount, jBooks, lBooks, best, cats] =
      await Promise.all([
        prisma.book.count({ where: { status: "PUBLISHED", deletedAt: null } }),
        prisma.book.count({
          where: {
            status: "PUBLISHED",
            deletedAt: null,
            catalogType: "JUPITER_EDITION",
          },
        }),
        prisma.book.count({
          where: {
            status: "PUBLISHED",
            deletedAt: null,
            catalogType: "LIBRARY_SELECTION",
          },
        }),
        prisma.book.findMany({
          where: {
            status: "PUBLISHED",
            deletedAt: null,
            catalogType: "JUPITER_EDITION",
          },
          orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
          take: 8,
          include: {
            author: { select: { name: true, slug: true } },
            category: { select: { name: true, slug: true } },
          },
        }),
        prisma.book.findMany({
          where: {
            status: "PUBLISHED",
            deletedAt: null,
            catalogType: "LIBRARY_SELECTION",
          },
          orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
          take: 8,
          include: {
            author: { select: { name: true, slug: true } },
            category: { select: { name: true, slug: true } },
          },
        }),
        prisma.book.findMany({
          where: { status: "PUBLISHED", deletedAt: null },
          orderBy: [
            { salesCount: "desc" },
            { isFeatured: "desc" },
            { createdAt: "desc" },
          ],
          take: 4,
          include: {
            author: { select: { name: true, slug: true } },
            category: { select: { name: true, slug: true } },
          },
        }),
        prisma.category.findMany({
          where: { isActive: true, deletedAt: null },
          orderBy: [{ displayOrder: "asc" }, { name: "asc" }],
          include: {
            _count: {
              select: {
                books: { where: { status: "PUBLISHED", deletedAt: null } },
              },
            },
          },
        }),
      ]);

    totalBooksCount = totalCount;
    jupiterCount = jCount;
    libraryCount = lCount;
    jupiterEditionBooks = jBooks;
    libraryBooks = lBooks;
    bestSellers = best;
    editorialBooks =
      jBooks.length >= 2
        ? jBooks.slice(0, 4)
        : [...jBooks, ...lBooks].slice(0, 4);
    categories = cats;
  } catch (err) {
    console.warn("[HomePage] Base MySQL non initialisée ou inaccessible :", err);
  }

  const orbitingCovers = (
    jupiterEditionBooks.length > 0 ? jupiterEditionBooks : libraryBooks
  )
    .map((b) => b.coverImageUrl)
    .slice(0, 5);

  return (
    <>
      <CinematicIntro bookCovers={orbitingCovers} />
      <HomeShowcase
        settings={settings}
        totalBooksCount={totalBooksCount}
        jupiterCount={jupiterCount}
        libraryCount={libraryCount}
        jupiterEditionBooks={jupiterEditionBooks}
        libraryBooks={libraryBooks}
        bestSellers={bestSellers}
        editorialBooks={editorialBooks}
        categories={categories}
      />
      <NewsletterForm
        title={settings.newsletterTitle}
        subtitle={settings.newsletterSubtitle}
      />
    </>
  );
}
