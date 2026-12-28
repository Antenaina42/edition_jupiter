"use client";

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  BookMarked,
  Box,
  ChevronLeft,
  ChevronRight,
  Crown,
  Grid3X3,
  Layers,
  List,
  RotateCcw,
  Search,
  ShoppingBag,
  SlidersHorizontal,
  Sparkles,
  X,
} from "lucide-react";
import { BookCard, type BookCardData } from "@/components/books/BookCard";
import { Book3DPreview } from "@/components/three/Book3DPreview";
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
  allCount: number;
  jupiterCount: number;
  libraryCount: number;
  categories: CategoryItem[];
}

type CatalogFilterValue = "all" | "JUPITER_EDITION" | "LIBRARY_SELECTION";

export function BoutiqueCatalog({
  initialBooks,
  initialTotal,
  initialTotalPages,
  allCount,
  jupiterCount,
  libraryCount,
  categories,
}: BoutiqueCatalogProps) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { addToCart } = useStore();

  const parseCatalogParam = (val: string | null): CatalogFilterValue => {
    if (val === "JUPITER_EDITION" || val === "LIBRARY_SELECTION") return val;
    return "all";
  };

  const [books, setBooks] = useState<BookCardData[]>(initialBooks);
  const [total, setTotal] = useState(initialTotal);
  const [totalPages, setTotalPages] = useState(initialTotalPages);
  const [loading, setLoading] = useState(false);

  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [catalogType, setCatalogType] = useState<CatalogFilterValue>(
    parseCatalogParam(searchParams.get("catalogType"))
  );
  const [q, setQ] = useState(searchParams.get("q") || "");
  const [category, setCategory] = useState(
    searchParams.get("category") || "all"
  );
  const [availability, setAvailability] = useState(
    searchParams.get("availability") || "all"
  );
  const [sort, setSort] = useState(searchParams.get("sort") || "newest");
  const [minPrice, setMinPrice] = useState(searchParams.get("minPrice") || "");
  const [maxPrice, setMaxPrice] = useState(searchParams.get("maxPrice") || "");
  const [page, setPage] = useState(Number(searchParams.get("page") || 1));

  // Keep local catalogType synced when user clicks Header links (/boutique?catalogType=...)
  const urlCatalogType = parseCatalogParam(searchParams.get("catalogType"));
  useEffect(() => {
    setCatalogType((prev) => {
      if (prev !== urlCatalogType) {
        setPage(1);
        return urlCatalogType;
      }
      return prev;
    });
  }, [urlCatalogType]);

  const fetchCatalog = useCallback(
    async (opts: {
      q: string;
      catalogType: CatalogFilterValue;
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
      if (opts.catalogType !== "all")
        params.set("catalogType", opts.catalogType);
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
      if (catalogType !== "all") params.set("catalogType", catalogType);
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
        catalogType,
        category,
        availability,
        sort,
        minPrice,
        maxPrice,
        page,
      });
    }, 200);

    return () => clearTimeout(timer);
  }, [
    q,
    catalogType,
    category,
    availability,
    sort,
    minPrice,
    maxPrice,
    page,
    fetchCatalog,
    router,
  ]);

  const hasActiveFilters = Boolean(
    q ||
      catalogType !== "all" ||
      category !== "all" ||
      availability !== "all" ||
      minPrice ||
      maxPrice
  );

  const handleResetFilters = () => {
    setCatalogType("all");
    setQ("");
    setCategory("all");
    setAvailability("all");
    setMinPrice("");
    setMaxPrice("");
    setSort("newest");
    setPage(1);
  };

  const handlePageChange = (nextPage: number) => {
    setPage(nextPage);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const headingTitle =
    catalogType === "JUPITER_EDITION"
      ? "Les Éditions"
      : catalogType === "LIBRARY_SELECTION"
      ? "Sélection"
      : "La Boutique";
  const headingAccent =
    catalogType === "JUPITER_EDITION"
      ? "Jupiter"
      : catalogType === "LIBRARY_SELECTION"
      ? "Librairie"
      : "Jupiter";
  const headingDesc =
    catalogType === "JUPITER_EDITION"
      ? "Découvrez nos ouvrages officiellement édités et publiés par Maison d'Édition Jupiter : auteurs malagasy, romans exclusifs et méthodes originales — tous présentés en 3D."
      : catalogType === "LIBRARY_SELECTION"
      ? "Parcourez notre sélection d'ouvrages internationaux et de référence vendus en boutique — développement personnel, business, langue coréenne et culture, avec aperçu 3D complet."
      : "Explorez nos deux univers en 3D interactive : nos Éditions Jupiter originales ainsi que notre Sélection Librairie d'ouvrages soigneusement choisis.";

  return (
    <div className="relative overflow-x-clip">
      {/* Subtle luminous studio aura */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 left-1/2 -translate-x-1/2 w-[900px] h-[340px] rounded-full blur-3xl opacity-55"
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(185,161,230,0.34) 0%, rgba(230,166,200,0.22) 45%, transparent 72%)",
        }}
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-10 pb-16 sm:pt-14 sm:pb-24">
        {/* Editorial Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-7">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/90 border border-[#A77CC3]/25 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.2em] text-[#8B61B0] shadow-2xs mb-4">
              <Sparkles className="w-3.5 h-3.5 text-[#A77CC3]" />
              Librairie 3D &bull; Face, Tranche &amp; Dos
            </span>
            <h1 className="font-editorial text-4xl sm:text-5xl font-bold text-[#1C1824] tracking-tight leading-[1.08] mb-3">
              {headingTitle}{" "}
              <span className="jupiter-gradient-text italic font-semibold">
                {headingAccent}
              </span>
            </h1>
            <p className="text-sm sm:text-base text-[#625B70] leading-relaxed">
              {headingDesc}
            </p>
          </div>

          <div className="inline-flex items-center gap-3 self-start lg:self-end rounded-2xl jupiter-glass-card px-4 py-2.5">
            <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.65)]" />
            <div className="text-xs">
              <span className="font-bold text-[#1C1824] tabular-nums">
                {total}
              </span>{" "}
              <span className="text-[#625B70]">
                ouvrage{total > 1 ? "s" : ""} affiché{total > 1 ? "s" : ""}
              </span>
            </div>
          </div>
        </div>

        {/* =================================================================
            DUAL CATALOG UNIVERSE SWITCHER (ÉDITIONS JUPITER vs LIBRAIRIE)
        ================================================================= */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 mb-7">
          {[
            {
              value: "all" as const,
              label: "Tout le catalogue",
              subtitle: "Éditions Jupiter + Sélection Librairie",
              count: allCount,
              icon: Layers,
            },
            {
              value: "JUPITER_EDITION" as const,
              label: "Éditions Jupiter",
              subtitle: "Ouvrages édités & publiés par notre maison",
              count: jupiterCount,
              icon: Crown,
            },
            {
              value: "LIBRARY_SELECTION" as const,
              label: "Sélection Librairie",
              subtitle: "Livres d'autres éditeurs vendus en boutique",
              count: libraryCount,
              icon: BookMarked,
            },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = catalogType === tab.value;
            return (
              <button
                key={tab.value}
                type="button"
                onClick={() => {
                  setPage(1);
                  setCatalogType(tab.value);
                }}
                className={`text-left rounded-[24px] p-4 sm:p-5 border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                  active
                    ? "jupiter-gradient-bg text-white border-transparent shadow-[0_18px_36px_-14px_rgba(152,107,189,0.85)]"
                    : "jupiter-glass-card text-[#1C1824] hover:border-[#A77CC3]/45"
                }`}
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  <div
                    className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${
                      active
                        ? "bg-white/22 text-white"
                        : "bg-[#F5F0FC] text-[#6D478E]"
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <p
                      className={`font-editorial text-lg font-bold leading-tight ${
                        active ? "text-white" : "text-[#1C1824]"
                      }`}
                    >
                      {tab.label}
                    </p>
                    <p
                      className={`text-xs mt-0.5 line-clamp-1 ${
                        active ? "text-white/85" : "text-[#625B70]"
                      }`}
                    >
                      {tab.subtitle}
                    </p>
                  </div>
                </div>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-bold tabular-nums shrink-0 ${
                    active
                      ? "bg-white/25 text-white"
                      : "bg-[#F5F0FC] text-[#6D478E]"
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Scrollable Quick Collection Pills */}
        {categories.length > 0 && (
          <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-5 no-scrollbar">
            <button
              type="button"
              onClick={() => {
                setPage(1);
                setCategory("all");
              }}
              className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition cursor-pointer border ${
                category === "all"
                  ? "bg-[#1C1824] text-white border-transparent shadow-xs"
                  : "bg-white/90 text-[#625B70] border-[#A77CC3]/20 hover:border-[#A77CC3]/50 hover:text-[#1C1824]"
              }`}
            >
              Toutes les collections
            </button>
            {categories.map((c) => {
              const active = category === c.slug;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => {
                    setPage(1);
                    setCategory(c.slug);
                  }}
                  className={`shrink-0 inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition cursor-pointer border ${
                    active
                      ? "bg-[#1C1824] text-white border-transparent shadow-xs"
                      : "bg-white/90 text-[#625B70] border-[#A77CC3]/20 hover:border-[#A77CC3]/50 hover:text-[#1C1824]"
                  }`}
                >
                  <span>{c.name}</span>
                  {typeof c._count?.books === "number" && (
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[10px] tabular-nums ${
                        active
                          ? "bg-white/20 text-white"
                          : "bg-[#F4EFFB] text-[#6D478E]"
                      }`}
                    >
                      {c._count.books}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}

        {/* Frosted Pearl-Glass Filter Dock */}
        <div className="rounded-[28px] jupiter-glass-card p-4 sm:p-5 mb-10 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
            <div className="md:col-span-5 relative">
              <Search className="w-4 h-4 text-[#8B61B0] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={q}
                onChange={(e) => {
                  setPage(1);
                  setQ(e.target.value);
                }}
                placeholder="Rechercher un titre, un auteur ou un ISBN..."
                className="w-full rounded-full bg-white/95 border border-[#A77CC3]/25 pl-11 pr-9 py-2.5 text-sm text-[#1C1824] placeholder:text-[#625B70]/65 focus:outline-none focus:border-[#A77CC3] focus:ring-2 focus:ring-[#B9A1E6]/40 transition"
              />
              {q && (
                <button
                  type="button"
                  onClick={() => {
                    setPage(1);
                    setQ("");
                  }}
                  aria-label="Effacer la recherche"
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full text-[#625B70] hover:bg-[#F4EFFB] hover:text-[#1C1824] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="md:col-span-3">
              <select
                value={category}
                onChange={(e) => {
                  setPage(1);
                  setCategory(e.target.value);
                }}
                aria-label="Filtrer par collection"
                className="w-full rounded-full bg-white/95 border border-[#A77CC3]/25 px-4 py-2.5 text-sm text-[#1C1824] focus:outline-none focus:border-[#A77CC3] focus:ring-2 focus:ring-[#B9A1E6]/40 transition"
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
                className="w-full rounded-full bg-white/95 border border-[#A77CC3]/25 px-4 py-2.5 text-sm text-[#1C1824] focus:outline-none focus:border-[#A77CC3] focus:ring-2 focus:ring-[#B9A1E6]/40 transition"
              >
                <option value="all">Toute disponibilité</option>
                <option value="in_stock">Disponible</option>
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
                className="w-full rounded-full bg-white/95 border border-[#A77CC3]/25 px-4 py-2.5 text-sm text-[#1C1824] focus:outline-none focus:border-[#A77CC3] focus:ring-2 focus:ring-[#B9A1E6]/40 transition"
              >
                <option value="newest">Nouveautés</option>
                <option value="popular">Popularité</option>
                <option value="price_asc">Prix croissant</option>
                <option value="price_desc">Prix décroissant</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-[#A77CC3]/12">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#625B70]">
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#A77CC3]" />
              <span className="font-medium">Budget (MGA) :</span>
              <input
                type="number"
                min={0}
                placeholder="Min"
                value={minPrice}
                onChange={(e) => {
                  setPage(1);
                  setMinPrice(e.target.value);
                }}
                className="w-24 rounded-full bg-white border border-[#A77CC3]/25 px-3 py-1.5 text-xs text-[#1C1824] focus:outline-none focus:ring-2 focus:ring-[#B9A1E6]/40"
              />
              <span className="text-[#A77CC3]">—</span>
              <input
                type="number"
                min={0}
                placeholder="Max"
                value={maxPrice}
                onChange={(e) => {
                  setPage(1);
                  setMaxPrice(e.target.value);
                }}
                className="w-24 rounded-full bg-white border border-[#A77CC3]/25 px-3 py-1.5 text-xs text-[#1C1824] focus:outline-none focus:ring-2 focus:ring-[#B9A1E6]/40"
              />
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="ml-1 inline-flex items-center gap-1 rounded-full bg-[#F4EFFB] hover:bg-[#EAE1F7] px-3 py-1.5 text-xs font-semibold text-[#6D478E] transition cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  Réinitialiser
                </button>
              )}
            </div>

            <div className="flex items-center gap-3">
              <span className="text-xs font-medium text-[#625B70] tabular-nums">
                {total} résultat{total > 1 ? "s" : ""}
              </span>
              <div className="inline-flex rounded-full bg-[#F5F1FC] border border-[#A77CC3]/20 p-1">
                <button
                  type="button"
                  onClick={() => setViewMode("grid")}
                  className={`p-1.5 rounded-full cursor-pointer transition ${
                    viewMode === "grid"
                      ? "jupiter-gradient-bg text-white shadow-xs"
                      : "text-[#625B70] hover:text-[#1C1824]"
                  }`}
                  aria-label="Affichage en grille 3D"
                >
                  <Grid3X3 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("list")}
                  className={`p-1.5 rounded-full cursor-pointer transition ${
                    viewMode === "list"
                      ? "jupiter-gradient-bg text-white shadow-xs"
                      : "text-[#625B70] hover:text-[#1C1824]"
                  }`}
                  aria-label="Affichage en liste 3D"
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
                className="h-[420px] rounded-[26px] bg-white/80 border border-[#A77CC3]/15 animate-pulse p-5 flex flex-col justify-between"
              >
                <div className="h-60 rounded-2xl bg-[#F3EEF9]" />
                <div className="space-y-2.5">
                  <div className="h-3 w-20 rounded-full bg-[#EFE9F8]" />
                  <div className="h-5 w-3/4 rounded-full bg-[#EAE2F5]" />
                  <div className="h-9 w-full rounded-full bg-[#F3EEF9] mt-3" />
                </div>
              </div>
            ))}
          </div>
        ) : books.length === 0 ? (
          <div className="rounded-[32px] jupiter-glass-card p-14 text-center max-w-xl mx-auto">
            <p className="font-editorial text-2xl sm:text-3xl font-bold text-[#1C1824] mb-2">
              Aucun ouvrage trouvé
            </p>
            <p className="text-sm text-[#625B70] mb-6">
              Essayez d&apos;élargir vos filtres ou de basculer sur « Tout le
              catalogue ».
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="inline-flex items-center gap-2 rounded-full jupiter-gradient-bg px-6 py-2.5 text-xs font-semibold text-white cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Afficher tout le catalogue
              </button>
            )}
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
                effectivePrice !== null &&
                effectivePrice > 0 &&
                availableQty > 0;
              const isJupiterEdition = book.catalogType === "JUPITER_EDITION";
              return (
                <div
                  key={book.id}
                  className="group flex flex-col sm:flex-row gap-6 rounded-[26px] jupiter-glass-card hover:border-[#A77CC3]/40 hover:shadow-[0_24px_48px_-20px_rgba(122,82,164,0.24)] p-4 sm:p-5 transition-all"
                >
                  <Link
                    href={`/livres/${book.slug}`}
                    className="relative w-full sm:w-44 py-5 rounded-2xl jupiter-studio-stage flex items-center justify-center shrink-0"
                  >
                    <Book3DPreview
                      title={book.title}
                      authorName={book.author.name}
                      coverImageUrl={book.coverImageUrl}
                      spineImageUrl={book.spineImageUrl}
                      backCoverImageUrl={book.backCoverImageUrl}
                      size="sm"
                    />
                  </Link>
                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        {isJupiterEdition ? (
                          <span className="inline-flex items-center gap-1 rounded-full jupiter-gradient-bg px-3 py-0.5 text-[10px] font-bold text-white">
                            <Crown className="w-2.5 h-2.5" /> Édition Jupiter
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full bg-white border border-[#A77CC3]/25 px-3 py-0.5 text-[10px] font-semibold text-[#625B70]">
                            <BookMarked className="w-2.5 h-2.5 text-[#8B61B0]" />{" "}
                            Sélection Librairie
                          </span>
                        )}
                        <span className="inline-block rounded-full bg-[#F5F0FC] px-3 py-0.5 text-[10px] font-bold uppercase tracking-[0.16em] text-[#8B61B0]">
                          {book.category.name}
                        </span>
                      </div>
                      <Link href={`/livres/${book.slug}`}>
                        <h3 className="font-editorial text-2xl font-bold text-[#1C1824] group-hover:text-[#6D478E] transition-colors mt-2">
                          {book.title}
                        </h3>
                      </Link>
                      <p className="text-sm text-[#625B70] mt-1">
                        Par{" "}
                        <span className="font-medium text-[#1C1824]">
                          {book.author.name}
                        </span>
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-4 pt-4 mt-4 border-t border-[#A77CC3]/12">
                      <div className="flex items-center gap-3">
                        <span className="text-xl font-bold text-[#1C1824] tabular-nums">
                          {formatMGA(effectivePrice)}
                        </span>
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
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
                          className="inline-flex items-center gap-1.5 rounded-full bg-[#F6F2FB] hover:bg-[#ECE4F8] px-4 py-2.5 text-xs font-semibold text-[#1C1824] transition"
                        >
                          <Box className="w-3.5 h-3.5 text-[#6D478E]" />
                          Voir en 3D 360°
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
                            className="inline-flex items-center gap-1.5 rounded-full jupiter-gradient-bg px-5 py-2.5 text-xs font-semibold text-white shadow-[0_8px_20px_-8px_rgba(152,107,189,0.75)] hover:opacity-95 transition cursor-pointer"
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
          <div className="mt-14 flex items-center justify-center gap-3">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => handlePageChange(Math.max(1, page - 1))}
              className="inline-flex items-center gap-1.5 rounded-full jupiter-glass-card px-5 py-2.5 text-xs font-semibold text-[#1C1824] hover:border-[#A77CC3]/45 disabled:opacity-40 cursor-pointer transition"
            >
              <ChevronLeft className="w-4 h-4 text-[#8B61B0]" /> Précédent
            </button>
            <span className="rounded-full bg-white/90 border border-[#A77CC3]/20 px-4 py-2 text-xs font-semibold text-[#625B70] tabular-nums">
              Page <strong className="text-[#1C1824]">{page}</strong> /{" "}
              {totalPages}
            </span>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => handlePageChange(Math.min(totalPages, page + 1))}
              className="inline-flex items-center gap-1.5 rounded-full jupiter-glass-card px-5 py-2.5 text-xs font-semibold text-[#1C1824] hover:border-[#A77CC3]/45 disabled:opacity-40 cursor-pointer transition"
            >
              Suivant <ChevronRight className="w-4 h-4 text-[#8B61B0]" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
