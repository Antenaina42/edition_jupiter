"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  BookMarked,
  Crown,
  Eye,
  FlipHorizontal2,
  ShoppingBag,
  Sparkles,
} from "lucide-react";
import {
  formatMGA,
  getAvailableBookQuantity,
  type BookCatalogTypeCode,
} from "@/lib/constants";
import { useStore } from "@/components/providers/StoreProvider";
import { Tilt3DCard } from "@/components/three/Tilt3DCard";
import { Book3DPreview } from "@/components/three/Book3DPreview";

export interface BookCardData {
  id: string;
  slug: string;
  title: string;
  coverImageUrl: string;
  coverSpreadUrl?: string | null;
  spineImageUrl?: string | null;
  backCoverImageUrl?: string | null;
  catalogType?: BookCatalogTypeCode;
  priceMinor: number | null;
  promoPriceMinor: number | null;
  manageStock?: boolean;
  stockQty: number;
  reservedQty: number;
  isDemo: boolean;
  isFeatured: boolean;
  createdAt: string | Date;
  author: { name: string; slug: string };
  category: { name: string; slug: string };
}

export function BookCard({
  book,
  rankBadge,
}: {
  book: BookCardData;
  rankBadge?: string;
}) {
  const { addToCart } = useStore();
  const [flipped, setFlipped] = useState(false);

  const managesStock = Boolean(book.manageStock);
  const availableQty = getAvailableBookQuantity(book);
  const effectivePrice =
    book.promoPriceMinor &&
    book.priceMinor &&
    book.promoPriceMinor < book.priceMinor
      ? book.promoPriceMinor
      : book.priceMinor;
  const hasPromo = Boolean(
    book.promoPriceMinor &&
      book.priceMinor &&
      book.promoPriceMinor < book.priceMinor
  );
  const canBuy =
    effectivePrice !== null && effectivePrice > 0 && availableQty > 0;
  const isJupiterEdition = book.catalogType === "JUPITER_EDITION";
  const hasFull3DSpread = Boolean(book.spineImageUrl || book.backCoverImageUrl);

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-35px" }}
      transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
      className="h-full"
    >
      <Tilt3DCard maxTilt={5} className="rounded-[26px]">
        <article className="group h-full flex flex-col rounded-[26px] jupiter-glass-card hover:border-[#A77CC3]/45 hover:shadow-[0_28px_60px_-22px_rgba(122,82,164,0.3)] transition-all duration-400 overflow-hidden">
          {/* True 6-Face 3D Book Studio Pedestal Stage */}
          <div className="relative aspect-[4/4.85] w-full overflow-hidden jupiter-studio-stage flex flex-col items-center justify-center px-4 pt-9 pb-4">
            {/* Soft studio aura */}
            <div
              className="pointer-events-none absolute w-44 h-44 rounded-full blur-2xl opacity-45 group-hover:opacity-75 transition-opacity duration-500"
              style={{
                background: isJupiterEdition
                  ? "radial-gradient(circle, rgba(167,124,195,0.45), rgba(232,207,160,0.35) 55%, transparent 78%)"
                  : "radial-gradient(circle, rgba(230,166,200,0.42), rgba(185,161,230,0.28) 55%, transparent 75%)",
              }}
            />

            <Link
              href={`/livres/${book.slug}`}
              className="relative z-10 flex items-center justify-center w-full h-full"
              aria-label={`Découvrir ${book.title} en 3D`}
            >
              <Book3DPreview
                title={book.title}
                authorName={book.author.name}
                coverImageUrl={book.coverImageUrl}
                spineImageUrl={book.spineImageUrl}
                backCoverImageUrl={book.backCoverImageUrl}
                size="md"
                flipped={flipped}
              />
            </Link>

            {/* Top Floating Badges */}
            <div className="absolute top-3 left-3 right-3 flex items-start justify-between gap-1.5 z-20 pointer-events-none">
              <div className="flex flex-wrap gap-1.5">
                {rankBadge && (
                  <span className="rounded-full bg-[#1C1824] text-white px-2.5 py-0.5 text-[10px] font-bold tracking-wider shadow-xs">
                    {rankBadge}
                  </span>
                )}
                {isJupiterEdition ? (
                  <span className="inline-flex items-center gap-1 rounded-full jupiter-gradient-bg text-white px-2.5 py-0.5 text-[10px] font-bold shadow-xs">
                    <Crown className="w-2.5 h-2.5" />
                    Édition Jupiter
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full bg-white/92 backdrop-blur-md text-[#625B70] border border-[#A77CC3]/25 px-2.5 py-0.5 text-[10px] font-semibold shadow-2xs">
                    <BookMarked className="w-2.5 h-2.5 text-[#8B61B0]" />
                    Librairie
                  </span>
                )}
                {hasPromo && (
                  <span className="rounded-full bg-[#E6A6C8] text-[#1C1824] px-2.5 py-0.5 text-[10px] font-bold shadow-xs">
                    Promo
                  </span>
                )}
                {availableQty <= 0 && (
                  <span className="rounded-full bg-[#1C1824]/85 text-white px-2.5 py-0.5 text-[10px] font-semibold">
                    Épuisé
                  </span>
                )}
                {book.isDemo && effectivePrice === null && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-white/95 text-[#625B70] border border-[#B9A1E6]/40 px-2.5 py-0.5 text-[10px] font-semibold">
                    <Sparkles className="w-3 h-3 text-[#A77CC3]" />
                    Démo
                  </span>
                )}
              </div>

              {/* Interactive 3D Flip Button (Face <-> Back Cover) */}
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setFlipped((f) => !f);
                }}
                title={
                  flipped
                    ? "Revenir à la couverture"
                    : hasFull3DSpread
                    ? "Retourner le livre en 3D (voir le dos)"
                    : "Retourner le livre en 3D"
                }
                className="pointer-events-auto inline-flex items-center gap-1 rounded-full bg-white/92 backdrop-blur-md border border-[#A77CC3]/25 px-2.5 py-1 text-[10px] font-bold text-[#6D478E] hover:bg-white hover:border-[#A77CC3] transition shadow-2xs cursor-pointer"
              >
                <FlipHorizontal2 className="w-3 h-3" />
                <span>{flipped ? "Face" : "3D"}</span>
              </button>
            </div>
          </div>

          {/* Editorial Info Footer */}
          <div className="flex-1 p-4 sm:p-5 flex flex-col justify-between gap-3.5 bg-white/88">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#8B61B0] mb-1.5 line-clamp-1">
                {book.category.name}
              </p>
              <Link href={`/livres/${book.slug}`}>
                <h3 className="font-editorial text-[1.06rem] font-bold text-[#1C1824] group-hover:text-[#6D478E] transition-colors line-clamp-2 leading-snug">
                  {book.title}
                </h3>
              </Link>
              <p className="text-xs text-[#625B70] mt-1 line-clamp-1">
                {book.author.name}
              </p>
            </div>

            <div className="space-y-3 pt-3 border-t border-[#A77CC3]/12">
              <div className="flex items-baseline justify-between gap-2">
                <div>
                  {effectivePrice !== null ? (
                    <div className="flex items-baseline gap-2">
                      <span className="text-base font-bold text-[#1C1824] tabular-nums">
                        {formatMGA(effectivePrice)}
                      </span>
                      {hasPromo && book.priceMinor && (
                        <span className="text-xs line-through text-[#625B70]/65">
                          {formatMGA(book.priceMinor)}
                        </span>
                      )}
                    </div>
                  ) : (
                    <span className="text-xs font-medium text-[#625B70]">
                      Tarif à définir
                    </span>
                  )}
                </div>

                <span
                  className={`inline-flex items-center gap-1.5 text-[11px] font-semibold ${
                    availableQty > 0 ? "text-emerald-700" : "text-rose-600"
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      availableQty > 0 ? "bg-emerald-500" : "bg-rose-500"
                    }`}
                  />
                  {!managesStock
                    ? "Disponible"
                    : availableQty > 0
                    ? `En stock (${availableQty})`
                    : "Rupture"}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <Link
                  href={`/livres/${book.slug}`}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-full bg-[#F6F2FB] hover:bg-[#ECE4F8] px-3 py-2.5 text-xs font-semibold text-[#1C1824] transition"
                >
                  <Eye className="w-3.5 h-3.5 text-[#6D478E]" />
                  Vue 360°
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
                    className="inline-flex items-center justify-center gap-1.5 rounded-full jupiter-gradient-bg px-4 py-2.5 text-xs font-semibold text-white shadow-[0_8px_20px_-8px_rgba(152,107,189,0.75)] hover:opacity-95 transition cursor-pointer"
                    aria-label={`Ajouter ${book.title} au panier`}
                  >
                    <ShoppingBag className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Panier</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </article>
      </Tilt3DCard>
    </motion.div>
  );
}
