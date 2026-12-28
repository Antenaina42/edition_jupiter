import React, { Suspense } from "react";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { BoutiqueCatalog } from "@/components/shop/BoutiqueCatalog";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Boutique — Éditions Jupiter & Sélection Librairie",
  description:
    "Découvrez les Éditions Jupiter (nos créations originales) ainsi que notre Sélection Librairie en aperçu 3D : romans, auteurs malagasy, mangas, langue coréenne et culture.",
};

export default async function BoutiquePage() {
  let books: Parameters<typeof BoutiqueCatalog>[0]["initialBooks"] = [];
  let total = 0;
  let jupiterCount = 0;
  let libraryCount = 0;
  let categories: Parameters<typeof BoutiqueCatalog>[0]["categories"] = [];

  try {
    const [bCount, jCount, lCount, bList, catList] = await Promise.all([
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
        where: { status: "PUBLISHED", deletedAt: null },
        orderBy: [{ createdAt: "desc" }],
        take: 12,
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
    total = bCount;
    jupiterCount = jCount;
    libraryCount = lCount;
    books = bList;
    categories = catList;
  } catch (err) {
    console.warn("[BoutiquePage] DB non initialisée :", err);
  }

  return (
    <Suspense
      fallback={
        <div className="py-28 text-center text-sm text-[#625B70]">
          Chargement du catalogue Jupiter 3D...
        </div>
      }
    >
      <BoutiqueCatalog
        initialBooks={books}
        initialTotal={total}
        initialTotalPages={Math.max(1, Math.ceil(total / 12))}
        allCount={total}
        jupiterCount={jupiterCount}
        libraryCount={libraryCount}
        categories={categories}
      />
    </Suspense>
  );
}
