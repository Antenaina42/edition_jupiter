"use client";

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Grid3X3,
  List,
  Search,
  SlidersHorizontal,
  ShoppingBag,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { BookCard, type BookCardData } from "@/components/books/BookCard";
import { formatMGA, getAvailableBookQuantity } from "@/lib/constants";
import { useStore } from "@/components/providers/StoreProvider";

interface CategoryItem {
  id: string;
  name: string;
  slug: string;
  _count?: { books: number };
}

interface BoutiqueCatalogProps {
  initialBooks: BookCardData[];
  initialTotal: number;
  initialTotalPages: number;
  categories: CategoryItem[];
}

export function BoutiqueCatalog({
  initialBooks,
  initialTotal,
  initialTotalPages,
  categories,
}: BoutiqueCatalogProps) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { addToCart } = useStore();

  const [books, setBooks] = useState<BookCardData[]>(initialBooks);
  const [total, setTotal] = useState(initialTotal);
  const [totalPages, setTotalPages] = useState(initialTotalPages);
  const [loading, setLoading] = useState(false);

  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [q, setQ] = useState(searchParams.get("q") || "");
  const [category, setCategory] = useState(searchParams.get("category") || "all");
  const [availability, setAvailability] = useState(
    searchParams.get("availability") || "all"
  );
  const [sort, setSort] = useState(searchParams.get("sort") || "newest");
  const [minPrice, setMinPrice] = useState(searchParams.get("minPrice") || "");
  const [maxPrice, setMaxPrice] = useState(searchParams.get("maxPrice") || "");
  const [page, setPage] = useState(Number(searchParams.get("page") || 1));

  const fetchCatalog = useCallback(
    async (opts: {
      q: string;
      category: string;
      availability: string;
      sort: string;
      minPrice: string;
      maxPrice: string;
      page: number;
    }) => {
      setLoading(true);
      const params = new URLSearchParams();
      if (opts.q.trim()) params.set("q", opts.q.trim());
      if (opts.category && opts.category !== "all")
        params.set("category", opts.category);
      if (opts.availability && opts.availability !== "all")
        params.set("availability", opts.availability);
      if (opts.sort) params.set("sort", opts.sort);
      if (opts.minPrice) params.set("minPrice", opts.minPrice);
      if (opts.maxPrice) params.set("maxPrice", opts.maxPrice);
      params.set("page", String(opts.page));
      params.set("limit", "12");

      try {
        const res = await fetch(`/api/books?${params.toString()}`, {
          cache: "no-store",
        });
        if (res.ok) {
          const data = (await res.json()) as {
            items: BookCardData[];
            pagination: { total: number; totalPages: number };
          };
          setBooks(data.items);
          setTotal(data.pagination.total);
          setTotalPages(data.pagination.totalPages);
        }
      } finally {
        setLoading(false);
      }
    },
    []
  );

  // Sync URL query params and fetch when filters change
  useEffect(() => {
    const timer = setTimeout(() => {
      const params = new URLSearchParams();
      if (q.trim()) params.set("q", q.trim());
      if (category !== "all") params.set("category", category);
      if (availability !== "all") params.set("availability", availability);
      if (sort !== "newest") params.set("sort", sort);
      if (minPrice) params.set("minPrice", minPrice);
      if (maxPrice) params.set("maxPrice", maxPrice);
      if (page > 1) params.set("page", String(page));

      const qs = params.toString();
      router.replace(qs ? `/boutique?${qs}` : "/boutique", { scroll: false });
      void fetchCatalog({
        q,
        category,
        availability,
        sort,
        minPrice,
        maxPrice,
        page,
      });
    }, 220);

    return () => clearTimeout(timer);
  }, [q, category, availability, sort, minPrice, maxPrice, page, fetchCatalog, router]);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
      {/* Header */}
      <div className="mb-10">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#A77CC3] mb-2">
          Librairie en ligne
        </p>
        <h1 className="font-editorial text-3xl sm:text-5xl font-bold text-[#24212B] mb-3">
          Boutique Maison d&apos;Édition Jupiter
        </h1>
        <p className="text-sm sm:text-base text-[#5F596E] max-w-2xl">
          Parcourez tous nos ouvrages publiés, recherchez par titre, auteur ou ISBN et filtrez selon vos envies de lecture.
        </p>
      </div>

      {/* Filters & Controls Bar */}
      <div className="rounded-3xl bg-[#FAF9FD] border border-[#A77CC3]/18 p-5 mb-8 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 text-[#5F596E] absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={q}
              onChange={(e) => {
                setPage(1);
                setQ(e.target.value);
              }}
              placeholder="Titre, auteur ou ISBN..."
              className="w-full rounded-full bg-white border border-[#A77CC3]/25 pl-10 pr-4 py-2.5 text-sm text-[#24212B] focus:outline-none focus:ring-2 focus:ring-[#B9A1E6]"
            />
          </div>

          <div className="md:col-span-3">
            <select
              value={category}
              onChange={(e) => {
                setPage(1);
                setCategory(e.target.value);
              }}
              aria-label="Filtrer par collection"
              className="w-full rounded-full bg-white border border-[#A77CC3]/25 px-4 py-2.5 text-sm text-[#24212B] focus:outline-none focus:ring-2 focus:ring-[#B9A1E6]"
            >
              <option value="all">Toutes les collections</option>
              {categories.map((c) => (
                <option key={c.id} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={availability}
              onChange={(e) => {
                setPage(1);
                setAvailability(e.target.value);
              }}
              aria-label="Filtrer par disponibilité"
              className="w-full rounded-full bg-white border border-[#A77CC3]/25 px-4 py-2.5 text-sm text-[#24212B] focus:outline-none focus:ring-2 focus:ring-[#B9A1E6]"
            >
              <option value="all">Toute disponibilité</option>
              <option value="in_stock">En stock</option>
              <option value="out_of_stock">Épuisé</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={sort}
              onChange={(e) => {
                setPage(1);
                setSort(e.target.value);
              }}
              aria-label="Trier les livres"
              className="w-full rounded-full bg-white border border-[#A77CC3]/25 px-4 py-2.5 text-sm text-[#24212B] focus:outline-none focus:ring-2 focus:ring-[#B9A1E6]"
            >
              <option value="newest">Nouveautés</option>
              <option value="popular">Popularité</option>
              <option value="price_asc">Prix croissant</option>
              <option value="price_desc">Prix décroissant</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-[#A77CC3]/12">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#5F596E]">
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#A77CC3]" />
            <span>Prix (MGA) :</span>
            <input
              type="number"
              min={0}
              placeholder="Min"
              value={minPrice}
              onChange={(e) => {
                setPage(1);
                setMinPrice(e.target.value);
              }}
              className="w-24 rounded-full bg-white border border-[#A77CC3]/25 px-3 py-1 text-xs text-[#24212B]"
            />
            <span>—</span>
            <input
              type="number"
              min={0}
              placeholder="Max"
              value={maxPrice}
              onChange={(e) => {
                setPage(1);
                setMaxPrice(e.target.value);
              }}
              className="w-24 rounded-full bg-white border border-[#A77CC3]/25 px-3 py-1 text-xs text-[#24212B]"
            />
            {(q || category !== "all" || availability !== "all" || minPrice || maxPrice) && (
              <button
                type="button"
                onClick={() => {
                  setQ("");
                  setCategory("all");
                  setAvailability("all");
                  setMinPrice("");
                  setMaxPrice("");
                  setSort("newest");
                  setPage(1);
                }}
                className="ml-2 text-xs font-semibold text-[#A77CC3] hover:underline cursor-pointer"
              >
                Réinitialiser
              </button>
            )}
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs font-medium text-[#5F596E]">
              {total} ouvrage{total > 1 ? "s" : ""}
            </span>
            <div className="inline-flex rounded-full bg-white border border-[#A77CC3]/25 p-0.5">
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                className={`p-1.5 rounded-full cursor-pointer transition ${
                  viewMode === "grid"
                    ? "bg-[#A77CC3] text-white"
                    : "text-[#5F596E] hover:text-[#24212B]"
                }`}
                aria-label="Affichage en grille"
              >
                <Grid3X3 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode("list")}
                className={`p-1.5 rounded-full cursor-pointer transition ${
                  viewMode === "list"
                    ? "bg-[#A77CC3] text-white"
                    : "text-[#5F596E] hover:text-[#24212B]"
                }`}
                aria-label="Affichage en liste"
              >
                <List className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Results */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {Array.from({ length: 8 }).map((_, idx) => (
            <div
              key={idx}
              className="h-96 rounded-2xl bg-[#F5F4F8] animate-pulse border border-[#A77CC3]/10"
            />
          ))}
        </div>
      ) : books.length === 0 ? (
        <div className="rounded-3xl bg-[#FAF9FD] border border-[#A77CC3]/18 p-14 text-center">
          <p className="font-editorial text-2xl font-bold text-[#24212B] mb-2">
            Aucun livre trouvé
          </p>
          <p className="text-sm text-[#5F596E]">
            Essayez de modifier vos filtres ou votre recherche.
          </p>
        </div>
      ) : viewMode === "grid" ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {books.map((book) => (
            <BookCard key={book.id} book={book} />
          ))}
        </div>
      ) : (
        <div className="space-y-4">
          {books.map((book) => {
            const availableQty = getAvailableBookQuantity(book);
            const effectivePrice =
              book.promoPriceMinor &&
              book.priceMinor &&
              book.promoPriceMinor < book.priceMinor
                ? book.promoPriceMinor
                : book.priceMinor;
            const canBuy =
              effectivePrice !== null && effectivePrice > 0 && availableQty > 0;
            return (
              <div
                key={book.id}
                className="flex flex-col sm:flex-row gap-5 rounded-2xl bg-white border border-[#A77CC3]/18 p-4 shadow-2xs"
              >
                <Link
                  href={`/livres/${book.slug}`}
                  className="relative w-full sm:w-32 aspect-[3/4] rounded-xl overflow-hidden bg-[#F5F4F8] shrink-0"
                >
                  <Image
                    src={book.coverImageUrl}
                    alt={book.title}
                    fill
                    sizes="140px"
                    className="object-cover"
                  />
                </Link>
                <div className="flex-1 flex flex-col justify-between">
                  <div>
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[#A77CC3]">
                      {book.category.name}
                    </span>
                    <Link href={`/livres/${book.slug}`}>
                      <h3 className="font-editorial text-xl font-bold text-[#24212B] hover:text-[#A77CC3] mt-0.5">
                        {book.title}
                      </h3>
                    </Link>
                    <p className="text-sm text-[#5F596E] mt-1">{book.author.name}</p>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-4 pt-4 mt-4 border-t border-[#A77CC3]/10">
                    <div>
                      <span className="text-lg font-bold text-[#24212B]">
                        {formatMGA(effectivePrice)}
                      </span>
                      <span className="ml-3 text-xs text-[#5F596E]">
                        {!book.manageStock
                          ? "Disponible"
                          : availableQty > 0
                          ? `En stock (${availableQty})`
                          : "Épuisé"}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Link
                        href={`/livres/${book.slug}`}
                        className="rounded-full bg-[#F5F4F8] px-4 py-2 text-xs font-semibold text-[#24212B]"
                      >
                        Voir la fiche
                      </Link>
                      {canBuy && (
                        <button
                          type="button"
                          onClick={() =>
                            addToCart({
                              bookId: book.id,
                              slug: book.slug,
                              title: book.title,
                              authorName: book.author.name,
                              coverImageUrl: book.coverImageUrl,
                              priceMinor: effectivePrice,
                              originalPriceMinor: book.priceMinor,
                              availableQty,
                            })
                          }
                          className="inline-flex items-center gap-1.5 rounded-full jupiter-gradient-bg px-4 py-2 text-xs font-semibold text-white cursor-pointer"
                        >
                          <ShoppingBag className="w-3.5 h-3.5" />
                          Ajouter au panier
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="mt-12 flex items-center justify-center gap-2">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="inline-flex items-center gap-1 rounded-full bg-[#F5F4F8] px-4 py-2 text-xs font-semibold text-[#24212B] disabled:opacity-40 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" /> Précédent
          </button>
          <span className="px-4 text-xs font-semibold text-[#5F596E]">
            Page {page} / {totalPages}
          </span>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="inline-flex items-center gap-1 rounded-full bg-[#F5F4F8] px-4 py-2 text-xs font-semibold text-[#24212B] disabled:opacity-40 cursor-pointer"
          >
            Suivant <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
