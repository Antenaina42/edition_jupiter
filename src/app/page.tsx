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

  try {
    const [newest, best, featured, cats] = await Promise.all([
      prisma.book.findMany({
        where: { status: "PUBLISHED", deletedAt: null },
        orderBy: { createdAt: "desc" },
        take: 8,
        include: {
          author: { select: { name: true, slug: true } },
          category: { select: { name: true, slug: true } },
        },
      }),
      prisma.book.findMany({
        where: { status: "PUBLISHED", deletedAt: null },
        orderBy: [{ salesCount: "desc" }, { isFeatured: "desc" }, { createdAt: "desc" }],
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
            select: { books: { where: { status: "PUBLISHED", deletedAt: null } } },
          },
        },
      }),
    ]);

    newestBooks = newest;
    bestSellers = best;
    editorialBooks = featured.length > 0 ? featured : newest.slice(0, 4);
    categories = cats;
  } catch (err) {
    console.warn("[HomePage] Base MySQL non initialisée ou inaccessible :", err);
  }

  return (
    <>
      <CinematicIntro />
      <HomeShowcase
        settings={settings}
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
