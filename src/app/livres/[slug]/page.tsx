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
    alternates: {
      canonical: `/livres/${book.slug}`,
    },
    openGraph: {
      title: book.seoTitle || book.title,
      description:
        book.seoDescription ||
        book.shortDescription ||
        `${book.title} — Maison d'Édition Jupiter`,
      images: [{ url: book.coverImageUrl, alt: book.title }],
      type: "book",
    },
    twitter: {
      card: "summary_large_image",
      title: book.seoTitle || `${book.title} — ${book.author.name}`,
      description:
        book.seoDescription ||
        book.shortDescription ||
        `Découvrez ${book.title} chez Maison d'Édition Jupiter.`,
      images: [book.coverImageUrl],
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

  const configuredSite = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(
    /\/+$/,
    ""
  );
  const baseUrl =
    configuredSite && !configuredSite.includes("localhost")
      ? configuredSite
      : "https://edition-jupiter.com";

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
    <div className="relative overflow-x-clip">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-0 w-[680px] h-[380px] rounded-full blur-3xl opacity-50"
        style={{
          background:
            "radial-gradient(circle, rgba(230,166,200,0.34), rgba(185,161,230,0.22) 55%, transparent 75%)",
        }}
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-8 pb-16 sm:pt-12 sm:pb-24">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />

        {/* Glass Pill Breadcrumbs */}
        <nav
          aria-label="Fil d'Ariane"
          className="inline-flex flex-wrap items-center gap-1.5 rounded-full bg-white/85 backdrop-blur-md border border-[#A77CC3]/18 px-4 py-1.5 text-xs text-[#625B70] mb-8 shadow-2xs"
        >
          <Link href="/" className="hover:text-[#6D478E] transition">
            Accueil
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-[#A77CC3]" />
          <Link href="/boutique" className="hover:text-[#6D478E] transition">
            Boutique
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-[#A77CC3]" />
          <Link
            href={`/boutique?category=${encodeURIComponent(
              book.category.slug
            )}`}
            className="hover:text-[#6D478E] transition"
          >
            {book.category.name}
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-[#A77CC3]" />
          <span className="font-semibold text-[#1C1824] line-clamp-1">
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
          <section className="mt-20 pt-14 border-t border-[#A77CC3]/16">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#8B61B0] mb-2">
              Dans le même univers
            </p>
            <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-[#1C1824] mb-8">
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
          <section className="mt-16 pt-14 border-t border-[#A77CC3]/16">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#8B61B0] mb-2">
              Bibliographie
            </p>
            <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-[#1C1824] mb-8">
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
    </div>
  );
}
