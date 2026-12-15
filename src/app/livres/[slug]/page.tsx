import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ChevronRight } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { isBookInStock } from "@/lib/constants";
import { BookDetailClient } from "@/components/books/BookDetailClient";
import { BookCard } from "@/components/books/BookCard";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const book = await prisma.book
    .findFirst({
      where: { slug, status: "PUBLISHED", deletedAt: null },
      include: { author: true, category: true },
    })
    .catch(() => null);

  if (!book) {
    return { title: "Livre introuvable" };
  }

  return {
    title: book.seoTitle || `${book.title} — ${book.author.name}`,
    description:
      book.seoDescription ||
      book.shortDescription ||
      `Découvrez ${book.title} par ${book.author.name} chez Maison d'Édition Jupiter.`,
    openGraph: {
      title: book.seoTitle || book.title,
      description:
        book.seoDescription ||
        book.shortDescription ||
        `${book.title} — Maison d'Édition Jupiter`,
      images: [{ url: book.coverImageUrl }],
      type: "book",
    },
  };
}

export default async function BookDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const book = await prisma.book.findFirst({
    where: { slug, status: "PUBLISHED", deletedAt: null },
    include: {
      author: true,
      category: true,
      images: { orderBy: { sortOrder: "asc" } },
    },
  });

  if (!book) {
    notFound();
  }

  const [user, similarBooks, sameAuthorBooks] = await Promise.all([
    getSessionUser(),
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
        author: { select: { name: true, slug: true } },
        category: { select: { name: true, slug: true } },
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
        author: { select: { name: true, slug: true } },
        category: { select: { name: true, slug: true } },
      },
    }),
  ]);

  let initialFavorited = false;
  if (user) {
    const fav = await prisma.favorite.findUnique({
      where: { userId_bookId: { userId: user.id, bookId: book.id } },
    });
    initialFavorited = Boolean(fav);
  }

  const baseUrl =
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, "") ||
    "http://localhost:3000";

  const effectivePrice =
    book.promoPriceMinor &&
    book.priceMinor &&
    book.promoPriceMinor < book.priceMinor
      ? book.promoPriceMinor
      : book.priceMinor;

  // Schema.org Book + Product + Breadcrumb JSON-LD
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Accueil", item: baseUrl },
          {
            "@type": "ListItem",
            position: 2,
            name: "Boutique",
            item: `${baseUrl}/boutique`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: book.category.name,
            item: `${baseUrl}/boutique?category=${book.category.slug}`,
          },
          {
            "@type": "ListItem",
            position: 4,
            name: book.title,
            item: `${baseUrl}/livres/${book.slug}`,
          },
        ],
      },
      {
        "@type": ["Book", "Product"],
        name: book.title,
        image: `${baseUrl}${book.coverImageUrl}`,
        author: { "@type": "Person", name: book.author.name },
        publisher: { "@type": "Organization", name: book.publisher },
        inLanguage: book.language,
        ...(book.isbn ? { isbn: book.isbn } : {}),
        ...(book.pages ? { numberOfPages: book.pages } : {}),
        description: book.shortDescription || book.description || book.title,
        ...(effectivePrice
          ? {
              offers: {
                "@type": "Offer",
                priceCurrency: "MGA",
                price: effectivePrice,
                availability: isBookInStock(book)
                  ? "https://schema.org/InStock"
                  : "https://schema.org/OutOfStock",
                url: `${baseUrl}/livres/${book.slug}`,
              },
            }
          : {}),
      },
    ],
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Breadcrumbs */}
      <nav
        aria-label="Fil d'Ariane"
        className="flex flex-wrap items-center gap-1.5 text-xs text-[#5F596E] mb-8"
      >
        <Link href="/" className="hover:text-[#A77CC3]">
          Accueil
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link href="/boutique" className="hover:text-[#A77CC3]">
          Boutique
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link
          href={`/boutique?category=${encodeURIComponent(book.category.slug)}`}
          className="hover:text-[#A77CC3]"
        >
          {book.category.name}
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="font-semibold text-[#24212B] line-clamp-1">
          {book.title}
        </span>
      </nav>

      <BookDetailClient
        book={{
          ...book,
          publishedDate: book.publishedDate
            ? book.publishedDate.toISOString()
            : null,
        }}
        initialFavorited={initialFavorited}
      />

      {/* Livres similaires */}
      {similarBooks.length > 0 && (
        <section className="mt-20 pt-12 border-t border-[#A77CC3]/15">
          <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-[#24212B] mb-8">
            Livres similaires dans la collection
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {similarBooks.map((b) => (
              <BookCard key={b.id} book={b} />
            ))}
          </div>
        </section>
      )}

      {/* Autres ouvrages du même auteur */}
      {sameAuthorBooks.length > 0 && (
        <section className="mt-16 pt-12 border-t border-[#A77CC3]/15">
          <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-[#24212B] mb-8">
            Autres ouvrages de {book.author.name}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {sameAuthorBooks.map((b) => (
              <BookCard key={b.id} book={b} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
