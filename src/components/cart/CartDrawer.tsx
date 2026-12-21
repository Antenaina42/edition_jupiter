"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Minus,
  Plus,
  ShoppingBag,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import { formatMGA } from "@/lib/constants";

export function CartDrawer() {
  const {
    items,
    subtotalMinor,
    isCartOpen,
    closeCart,
    updateQuantity,
    removeFromCart,
  } = useStore();

  const totalCount = items.reduce((acc, i) => acc + i.quantity, 0);

  return (
    <AnimatePresence>
      {isCartOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeCart}
            className="fixed inset-0 z-50 bg-[#1C1824]/25 backdrop-blur-sm"
          />
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 30, stiffness: 300 }}
            className="fixed right-0 top-0 bottom-0 z-50 w-full max-w-md bg-[#FCFBFE]/95 backdrop-blur-2xl shadow-[0_24px_80px_-16px_rgba(44,28,70,0.35)] border-l border-[#A77CC3]/20 flex flex-col"
            aria-label="Panier"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-5 border-b border-[#A77CC3]/14 bg-white/75">
              <div className="flex items-center gap-2.5">
                <span className="w-9 h-9 rounded-2xl bg-[#F5F0FC] border border-[#A77CC3]/20 flex items-center justify-center text-[#8B61B0]">
                  <ShoppingBag className="w-4 h-4" />
                </span>
                <div>
                  <h2 className="font-editorial text-lg font-bold text-[#1C1824] leading-tight">
                    Votre panier
                  </h2>
                  <p className="text-[11px] text-[#625B70]">
                    {totalCount} article{totalCount > 1 ? "s" : ""}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={closeCart}
                className="p-2 rounded-full text-[#625B70] hover:bg-[#F5F0FC] hover:text-[#1C1824] transition cursor-pointer"
                aria-label="Fermer le panier"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-3.5">
              {items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12">
                  <div className="w-18 h-18 rounded-3xl jupiter-studio-stage border border-[#A77CC3]/20 flex items-center justify-center mb-5 shadow-xs">
                    <ShoppingBag className="w-7 h-7 text-[#8B61B0]" />
                  </div>
                  <p className="font-editorial text-xl font-bold text-[#1C1824] mb-1.5">
                    Votre panier est vide
                  </p>
                  <p className="text-sm text-[#625B70] mb-6 max-w-xs">
                    Explorez nos collections 3D pour découvrir de nouveaux
                    univers.
                  </p>
                  <Link
                    href="/boutique"
                    onClick={closeCart}
                    className="inline-flex items-center gap-2 rounded-full jupiter-gradient-bg px-6 py-3 text-sm font-semibold text-white shadow-[0_12px_26px_-10px_rgba(152,107,189,0.8)] hover:opacity-95 transition"
                  >
                    <Sparkles className="w-4 h-4" />
                    Parcourir la boutique
                  </Link>
                </div>
              ) : (
                items.map((item) => (
                  <div
                    key={item.bookId}
                    className="flex gap-3.5 p-3.5 rounded-[22px] bg-white/90 border border-[#A77CC3]/16 shadow-2xs hover:border-[#A77CC3]/35 transition"
                  >
                    <Link
                      href={`/livres/${item.slug}`}
                      onClick={closeCart}
                      className="relative w-16 h-23 rounded-r-[6px] rounded-l-[2px] overflow-hidden shrink-0 bg-white border border-white shadow-[0_10px_20px_-8px_rgba(44,28,70,0.3)]"
                    >
                      <Image
                        src={item.coverImageUrl}
                        alt={item.title}
                        fill
                        unoptimized
                        sizes="64px"
                        className="object-cover"
                      />
                      <div className="pointer-events-none absolute inset-0 book-3d-spine-crease" />
                    </Link>

                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div>
                        <Link
                          href={`/livres/${item.slug}`}
                          onClick={closeCart}
                          className="font-editorial text-[0.98rem] font-bold text-[#1C1824] hover:text-[#6D478E] line-clamp-1 leading-snug"
                        >
                          {item.title}
                        </Link>
                        <p className="text-xs text-[#625B70] mt-0.5 line-clamp-1">
                          {item.authorName}
                        </p>
                      </div>

                      <div className="flex items-center justify-between mt-2.5">
                        <div className="inline-flex items-center rounded-full bg-[#F7F3FC] border border-[#A77CC3]/20">
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(item.bookId, item.quantity - 1)
                            }
                            className="p-1.5 text-[#625B70] hover:text-[#1C1824] cursor-pointer"
                            aria-label="Diminuer la quantité"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="px-2.5 text-xs font-bold text-[#1C1824] tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(item.bookId, item.quantity + 1)
                            }
                            disabled={item.quantity >= item.availableQty}
                            className="p-1.5 text-[#625B70] hover:text-[#1C1824] disabled:opacity-40 cursor-pointer"
                            aria-label="Augmenter la quantité"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold text-[#1C1824] tabular-nums">
                            {formatMGA((item.priceMinor ?? 0) * item.quantity)}
                          </span>
                          <button
                            type="button"
                            onClick={() => removeFromCart(item.bookId)}
                            className="p-1 text-[#625B70] hover:text-rose-500 transition cursor-pointer"
                            aria-label="Supprimer du panier"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Footer */}
            {items.length > 0 && (
              <div className="border-t border-[#A77CC3]/16 px-6 py-5 bg-white/85 backdrop-blur-md space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-[#625B70]">Sous-total</span>
                  <span className="text-xl font-bold text-[#1C1824] tabular-nums">
                    {formatMGA(subtotalMinor)}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <Link
                    href="/panier"
                    onClick={closeCart}
                    className="inline-flex items-center justify-center rounded-full bg-white border border-[#A77CC3]/35 px-4 py-3 text-xs sm:text-sm font-semibold text-[#1C1824] hover:bg-[#F5F0FC] transition"
                  >
                    Voir le panier
                  </Link>
                  <Link
                    href="/commande"
                    onClick={closeCart}
                    className="inline-flex items-center justify-center gap-1.5 rounded-full jupiter-gradient-bg px-4 py-3 text-xs sm:text-sm font-semibold text-white shadow-[0_12px_26px_-10px_rgba(152,107,189,0.8)] hover:opacity-95 transition"
                  >
                    Commander <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
