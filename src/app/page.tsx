import React from "react";
import { prisma } from "@/lib/prisma";
import { getSiteSettings } from "@/lib/settings";
import { CinematicIntro } from "@/components/CinematicIntro";
import { HomeShowcase } from "@/components/home/HomeShowcase";
import { NewsletterForm } from "@/components/home/NewsletterForm";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const settings = await getSiteSettings();

  let newestBooks: Parameters<typeof HomeShowcase>[0]["newestBooks"] = [];
  let bestSellers: Parameters<typeof HomeShowcase>[0]["bestSellers"] = [];
  let editorialBooks: Parameters<typeof HomeShowcase>[0]["editorialBooks"] = [];
  let categories: Parameters<typeof HomeShowcase>[0]["categories"] = [];
  let totalBooksCount = 0;

  try {
    const [totalCount, newest, best, featured, cats] = await Promise.all([
      prisma.book.count({ where: { status: "PUBLISHED", deletedAt: null } }),
      prisma.book.findMany({
        where: { status: "PUBLISHED", deletedAt: null },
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
      prisma.book.findMany({
        where: { status: "PUBLISHED", deletedAt: null, isFeatured: true },
        orderBy: { createdAt: "desc" },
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
    newestBooks = newest;
    bestSellers = best;
    editorialBooks = featured.length > 0 ? featured : newest.slice(0, 4);
    categories = cats;
  } catch (err) {
    console.warn("[HomePage] Base MySQL non initialisée ou inaccessible :", err);
  }

  const orbitingCovers = (
    editorialBooks.length > 0 ? editorialBooks : newestBooks
  )
    .map((b) => b.coverImageUrl)
    .slice(0, 5);

  return (
    <>
      <CinematicIntro bookCovers={orbitingCovers} />
      <HomeShowcase
        settings={settings}
        totalBooksCount={totalBooksCount}
        newestBooks={newestBooks}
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
