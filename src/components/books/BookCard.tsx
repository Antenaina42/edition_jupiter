"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { Eye, ShoppingBag, Sparkles } from "lucide-react";
import {
  formatMGA,
  getAvailableBookQuantity,
  isCompactDemoCover,
} from "@/lib/constants";
import { useStore } from "@/components/providers/StoreProvider";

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

export function BookCard({ book }: { book: BookCardData }) {
  const { addToCart } = useStore();
  const managesStock = Boolean(book.manageStock);
  const availableQty = getAvailableBookQuantity(book);
  const effectivePrice =
    book.promoPriceMinor && book.priceMinor && book.promoPriceMinor < book.priceMinor
      ? book.promoPriceMinor
      : book.priceMinor;
  const hasPromo = Boolean(
    book.promoPriceMinor && book.priceMinor && book.promoPriceMinor < book.priceMinor
  );
  const isNew =
    Date.now() - new Date(book.createdAt).getTime() < 1000 * 60 * 60 * 24 * 30;
  const canBuy = effectivePrice !== null && effectivePrice > 0 && availableQty > 0;
  const isCompactReferenceCover = isCompactDemoCover(
    book.coverImageUrl,
    book.isDemo
  );

  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.45 }}
      className="group flex flex-col rounded-2xl bg-white border border-[#A77CC3]/16 shadow-[0_12px_32px_-16px_rgba(36,33,43,0.08)] hover:shadow-[0_20px_48px_-14px_rgba(167,124,195,0.28)] transition-all duration-300 overflow-hidden"
    >
      <Link
        href={`/livres/${book.slug}`}
        className={`relative aspect-[3/4] w-full overflow-hidden ${
          isCompactReferenceCover
            ? "bg-gradient-to-b from-[#FAF9FD] via-[#F5F4F8] to-[#EAE5F5] flex flex-col items-center justify-center p-5"
            : "bg-[#F5F4F8]"
        }`}
      >
        {isCompactReferenceCover ? (
          <div className="relative flex flex-col items-center">
            <div className="relative w-[155px] h-[217px] rounded-[4px] overflow-hidden shadow-[0_14px_26px_-8px_rgba(36,33,43,0.34)] border border-white/80 bg-white transition-transform duration-500 group-hover:-translate-y-1.5 group-hover:scale-[1.03]">
              <Image
                src={book.coverImageUrl}
                alt={book.title}
                fill
                unoptimized
                sizes="165px"
                className="object-cover"
              />
            </div>
            <div className="w-[175px] h-2 rounded-full jupiter-marble-shelf mt-0.5 opacity-90" />
          </div>
        ) : (
          <Image
            src={book.coverImageUrl}
            alt={book.title}
            fill
            unoptimized
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        )}

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          {hasPromo && (
            <span className="rounded-full bg-[#E6A6C8] text-[#24212B] px-2.5 py-0.5 text-[11px] font-bold shadow-xs">
              Promotion
            </span>
          )}
          {isNew && !hasPromo && (
            <span className="rounded-full bg-white/95 text-[#A77CC3] border border-[#A77CC3]/30 px-2.5 py-0.5 text-[11px] font-semibold shadow-xs">
              Nouveau
            </span>
          )}
          {availableQty <= 0 && (
            <span className="rounded-full bg-[#24212B]/85 text-white px-2.5 py-0.5 text-[11px] font-semibold">
              Épuisé
            </span>
          )}
          {book.isDemo && effectivePrice === null && (
            <span className="inline-flex items-center gap-1 rounded-full bg-white/95 text-[#5F596E] border border-[#B9A1E6]/40 px-2.5 py-0.5 text-[10px] font-semibold">
              <Sparkles className="w-3 h-3 text-[#A77CC3]" />
              Démo catalogue
            </span>
          )}
        </div>
      </Link>

      <div className="flex-1 p-4 flex flex-col justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#A77CC3] mb-1">
            {book.category.name}
          </p>
          <Link href={`/livres/${book.slug}`}>
            <h3 className="font-editorial text-base font-bold text-[#24212B] group-hover:text-[#A77CC3] transition-colors line-clamp-2 leading-snug">
              {book.title}
            </h3>
          </Link>
          <p className="text-xs text-[#5F596E] mt-1 line-clamp-1">
            {book.author.name}
          </p>
        </div>

        <div className="space-y-3 pt-2 border-t border-[#A77CC3]/10">
          <div className="flex items-baseline justify-between gap-2">
            <div>
              {effectivePrice !== null ? (
                <div className="flex items-baseline gap-2">
                  <span className="text-base font-bold text-[#24212B]">
                    {formatMGA(effectivePrice)}
                  </span>
                  {hasPromo && book.priceMinor && (
                    <span className="text-xs line-through text-[#5F596E]/70">
                      {formatMGA(book.priceMinor)}
                    </span>
                  )}
                </div>
              ) : (
                <span className="text-xs font-medium text-[#5F596E]">
                  Tarif à renseigner (démo)
                </span>
              )}
            </div>
            <span
              className={`text-[11px] font-medium ${
                availableQty > 0 ? "text-emerald-700" : "text-rose-600"
              }`}
            >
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
              className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-full bg-[#F5F4F8] hover:bg-[#EAE5F5] px-3 py-2 text-xs font-semibold text-[#24212B] transition"
            >
              <Eye className="w-3.5 h-3.5" />
              Voir le livre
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
                className="inline-flex items-center justify-center gap-1 rounded-full jupiter-gradient-bg px-3.5 py-2 text-xs font-semibold text-white hover:opacity-95 transition cursor-pointer"
                title="Ajouter au panier"
              >
                <ShoppingBag className="w-3.5 h-3.5" />
                Panier
              </button>
            )}
          </div>
        </div>
      </div>
    </motion.article>
  );
}
