"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { Box, Eye, ShoppingBag, Sparkles } from "lucide-react";
import {
  formatMGA,
  getAvailableBookQuantity,
  isCompactDemoCover,
} from "@/lib/constants";
import { useStore } from "@/components/providers/StoreProvider";
import { Tilt3DCard } from "@/components/three/Tilt3DCard";

export interface BookCardData {
  id: string;
  slug: string;
  title: string;
  coverImageUrl: string;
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
  const isNew =
    Date.now() - new Date(book.createdAt).getTime() < 1000 * 60 * 60 * 24 * 30;
  const canBuy =
    effectivePrice !== null && effectivePrice > 0 && availableQty > 0;
  const isCompactReferenceCover = isCompactDemoCover(
    book.coverImageUrl,
    book.isDemo
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-35px" }}
      transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
      className="h-full"
    >
      <Tilt3DCard maxTilt={6} className="rounded-[26px]">
        <article className="group h-full flex flex-col rounded-[26px] jupiter-glass-card hover:border-[#A77CC3]/40 hover:shadow-[0_28px_60px_-22px_rgba(122,82,164,0.3)] transition-all duration-400 overflow-hidden">
          {/* 3D Studio Pedestal Stage */}
          <Link
            href={`/livres/${book.slug}`}
            className="relative aspect-[4/4.7] w-full overflow-hidden jupiter-studio-stage flex flex-col items-center justify-center px-5 pt-7 pb-5"
          >
            {/* Subtle soft ambient light orb behind cover */}
            <div
              className="pointer-events-none absolute w-40 h-40 rounded-full blur-2xl opacity-45 group-hover:opacity-70 transition-opacity duration-500"
              style={{
                background:
                  "radial-gradient(circle, rgba(230,166,200,0.45), rgba(185,161,230,0.28) 55%, transparent 75%)",
              }}
            />

            {/* Physical 3D Hardcover Book Presentation */}
            <div className="book-3d-scene relative z-10 flex flex-col items-center">
              <div className="relative flex items-stretch">
                {/* Main Front Cover with 3D tilt & spine crease */}
                <div
                  className={`book-3d-object relative rounded-l-[3px] rounded-r-[7px] overflow-hidden bg-white border border-white/85 ${
                    isCompactReferenceCover
                      ? "w-[138px] h-[196px]"
                      : "w-[152px] sm:w-[162px] h-[218px] sm:h-[232px]"
                  }`}
                >
                  <Image
                    src={book.coverImageUrl}
                    alt={book.title}
                    fill
                    unoptimized
                    sizes="180px"
                    className="object-cover"
                  />
                  {/* Tactile spine crease lighting */}
                  <div className="pointer-events-none absolute inset-0 book-3d-spine-crease" />
                </div>

                {/* Visible physical cream paper pages block on right edge */}
                <div
                  aria-hidden="true"
                  className="w-[7px] my-[4px] -ml-[2px] rounded-r-[3px] book-3d-pages opacity-90 transition-transform duration-500 group-hover:translate-x-[1px] group-hover:-translate-y-1.5"
                />
              </div>

              {/* Luminous Marble Plinth Reflection */}
              <div className="w-[172px] h-2.5 rounded-full jupiter-marble-shelf mt-3 opacity-85 transition-transform duration-500 group-hover:scale-x-95" />
            </div>

            {/* Floating Top Badges */}
            <div className="absolute top-3.5 left-3.5 right-3.5 flex items-start justify-between gap-2 z-20">
              <div className="flex flex-wrap gap-1.5">
                {rankBadge && (
                  <span className="rounded-full bg-[#1C1824] text-white px-2.5 py-0.5 text-[10px] font-bold tracking-wider shadow-xs">
                    {rankBadge}
                  </span>
                )}
                {hasPromo && (
                  <span className="rounded-full bg-[#E6A6C8] text-[#1C1824] px-2.5 py-0.5 text-[10px] font-bold shadow-xs">
                    Promotion
                  </span>
                )}
                {isNew && !hasPromo && !rankBadge && (
                  <span className="rounded-full bg-white/92 backdrop-blur-md text-[#6D478E] border border-[#A77CC3]/25 px-2.5 py-0.5 text-[10px] font-bold shadow-2xs">
                    Nouveau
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

              {/* 3D indicator badge on hover */}
              <span className="inline-flex items-center gap-1 rounded-full bg-white/90 backdrop-blur-md border border-[#A77CC3]/20 px-2 py-0.5 text-[10px] font-semibold text-[#6D478E] opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300 shadow-2xs">
                <Box className="w-3 h-3" /> 3D
              </span>
            </div>
          </Link>

          {/* Editorial Info Footer */}
          <div className="flex-1 p-4 sm:p-5 flex flex-col justify-between gap-3.5 bg-white/85">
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
                  Découvrir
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
