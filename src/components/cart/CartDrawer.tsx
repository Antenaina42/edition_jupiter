"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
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

  return (
    <AnimatePresence>
      {isCartOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeCart}
            className="fixed inset-0 z-50 bg-[#24212B]/25 backdrop-blur-xs"
          />
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 28, stiffness: 280 }}
            className="fixed right-0 top-0 bottom-0 z-50 w-full max-w-md bg-white shadow-2xl border-l border-[#A77CC3]/15 flex flex-col"
            aria-label="Panier"
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#A77CC3]/15">
              <div className="flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-[#A77CC3]" />
                <h2 className="font-editorial text-lg font-bold text-[#24212B]">
                  Votre panier
                </h2>
              </div>
              <button
                type="button"
                onClick={closeCart}
                className="p-2 rounded-full text-[#5F596E] hover:bg-[#F5F4F8] cursor-pointer"
                aria-label="Fermer le panier"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
              {items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12">
                  <div className="w-16 h-16 rounded-full bg-[#F5F4F8] flex items-center justify-center mb-4">
                    <ShoppingBag className="w-7 h-7 text-[#A77CC3]" />
                  </div>
                  <p className="text-base font-semibold text-[#24212B] mb-1">
                    Votre panier est vide
                  </p>
                  <p className="text-sm text-[#5F596E] mb-6">
                    Explorez nos collections pour découvrir de nouveaux univers.
                  </p>
                  <Link
                    href="/boutique"
                    onClick={closeCart}
                    className="rounded-full jupiter-gradient-bg px-6 py-2.5 text-sm font-semibold text-white"
                  >
                    Parcourir la boutique
                  </Link>
                </div>
              ) : (
                items.map((item) => (
                  <div
                    key={item.bookId}
                    className="flex gap-3.5 p-3 rounded-2xl bg-[#FAF9FD] border border-[#A77CC3]/12"
                  >
                    <Link
                      href={`/livres/${item.slug}`}
                      onClick={closeCart}
                      className="relative w-16 h-22 rounded-lg overflow-hidden shrink-0 bg-white border border-[#A77CC3]/15"
                    >
                      <Image
                        src={item.coverImageUrl}
                        alt={item.title}
                        fill
                        sizes="64px"
                        className="object-cover"
                      />
                    </Link>
                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div>
                        <Link
                          href={`/livres/${item.slug}`}
                          onClick={closeCart}
                          className="text-sm font-semibold text-[#24212B] hover:text-[#A77CC3] line-clamp-1"
                        >
                          {item.title}
                        </Link>
                        <p className="text-xs text-[#5F596E]">{item.authorName}</p>
                      </div>
                      <div className="flex items-center justify-between mt-2">
                        <div className="inline-flex items-center rounded-full bg-white border border-[#A77CC3]/25">
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.bookId, item.quantity - 1)}
                            className="p-1.5 text-[#5F596E] hover:text-[#24212B] cursor-pointer"
                            aria-label="Diminuer la quantité"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="px-2.5 text-xs font-semibold tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.bookId, item.quantity + 1)}
                            disabled={item.quantity >= item.availableQty}
                            className="p-1.5 text-[#5F596E] hover:text-[#24212B] disabled:opacity-40 cursor-pointer"
                            aria-label="Augmenter la quantité"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold text-[#24212B]">
                            {formatMGA((item.priceMinor ?? 0) * item.quantity)}
                          </span>
                          <button
                            type="button"
                            onClick={() => removeFromCart(item.bookId)}
                            className="p-1 text-[#5F596E] hover:text-rose-500 cursor-pointer"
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

            {items.length > 0 && (
              <div className="border-t border-[#A77CC3]/15 px-6 py-5 bg-[#FAF9FD] space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-[#5F596E]">Sous-total</span>
                  <span className="text-lg font-bold text-[#24212B]">
                    {formatMGA(subtotalMinor)}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <Link
                    href="/panier"
                    onClick={closeCart}
                    className="inline-flex items-center justify-center rounded-full bg-white border border-[#A77CC3]/30 px-4 py-2.5 text-sm font-semibold text-[#24212B] hover:bg-[#F5F4F8] transition"
                  >
                    Voir le panier
                  </Link>
                  <Link
                    href="/commande"
                    onClick={closeCart}
                    className="inline-flex items-center justify-center gap-1.5 rounded-full jupiter-gradient-bg px-4 py-2.5 text-sm font-semibold text-white hover:opacity-95 transition"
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
