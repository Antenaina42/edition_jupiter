"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Minus,
  Plus,
  ShoppingBag,
  Sparkles,
  Tag,
  Trash2,
} from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import { formatMGA } from "@/lib/constants";

export default function PanierPage() {
  const { items, subtotalMinor, updateQuantity, removeFromCart } = useStore();
  const [couponInput, setCouponInput] = useState("");
  const [couponFeedback, setCouponFeedback] = useState<{
    valid: boolean;
    code?: string;
    discountMinor?: number;
    message: string;
  } | null>(null);

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInput.trim() || items.length === 0) return;

    const res = await fetch("/api/coupons/validate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        code: couponInput.trim(),
        items: items.map((i) => ({ bookId: i.bookId, quantity: i.quantity })),
      }),
    });
    const data = (await res.json()) as {
      valid?: boolean;
      code?: string;
      discountMinor?: number;
      error?: string;
    };

    if (!res.ok) {
      setCouponFeedback({
        valid: false,
        message: data.error || "Code promo invalide.",
      });
      return;
    }

    setCouponFeedback({
      valid: true,
      code: data.code,
      discountMinor: data.discountMinor,
      message: `Code ${data.code} appliqué (-${formatMGA(
        data.discountMinor || 0
      )})`,
    });
    try {
      sessionStorage.setItem("jupiter_pending_coupon", data.code || "");
    } catch {
      // ignore
    }
  };

  const discount = couponFeedback?.valid
    ? couponFeedback.discountMinor || 0
    : 0;
  const totalEstimated = Math.max(0, subtotalMinor - discount);
  const totalCount = items.reduce((acc, i) => acc + i.quantity, 0);

  return (
    <div className="relative overflow-x-clip">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[800px] h-[300px] rounded-full blur-3xl opacity-50"
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(185,161,230,0.34), rgba(230,166,200,0.22) 55%, transparent 74%)",
        }}
      />

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-9">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/90 border border-[#A77CC3]/25 px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-[#8B61B0] mb-3">
              <Sparkles className="w-3.5 h-3.5" /> Sélection de lecture
            </span>
            <h1 className="font-editorial text-3xl sm:text-5xl font-bold text-[#1C1824] tracking-tight">
              Mon panier
            </h1>
          </div>
          {items.length > 0 && (
            <span className="rounded-full jupiter-glass-card px-4 py-2 text-xs font-semibold text-[#625B70] tabular-nums">
              {totalCount} ouvrage{totalCount > 1 ? "s" : ""}
            </span>
          )}
        </div>

        {items.length === 0 ? (
          <div className="rounded-[32px] jupiter-glass-card p-14 text-center max-w-xl mx-auto">
            <div className="w-18 h-18 rounded-3xl jupiter-studio-stage border border-[#A77CC3]/20 flex items-center justify-center mx-auto mb-5">
              <ShoppingBag className="w-8 h-8 text-[#8B61B0]" />
            </div>
            <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-[#1C1824] mb-2">
              Votre panier est actuellement vide
            </h2>
            <p className="text-sm text-[#625B70] mb-7">
              Explorez la librairie 3D Maison d&apos;Édition Jupiter pour
              trouver votre prochaine lecture.
            </p>
            <Link
              href="/boutique"
              className="inline-flex items-center gap-2 rounded-full jupiter-gradient-bg px-7 py-3.5 text-sm font-semibold text-white shadow-[0_14px_30px_-10px_rgba(152,107,189,0.8)] hover:opacity-95 transition"
            >
              Découvrir la boutique <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-8 space-y-4">
              {items.map((item) => (
                <div
                  key={item.bookId}
                  className="flex flex-col sm:flex-row gap-5 rounded-[26px] jupiter-glass-card p-4 sm:p-5 hover:border-[#A77CC3]/35 transition"
                >
                  <Link
                    href={`/livres/${item.slug}`}
                    className="relative w-full sm:w-28 py-3 rounded-2xl jupiter-studio-stage flex items-center justify-center shrink-0"
                  >
                    <div className="relative w-20 h-28 rounded-r-[6px] rounded-l-[2px] overflow-hidden bg-white border border-white/90 shadow-[0_14px_24px_-10px_rgba(44,28,70,0.32)]">
                      <Image
                        src={item.coverImageUrl}
                        alt={item.title}
                        fill
                        unoptimized
                        sizes="96px"
                        className="object-cover"
                      />
                      <div className="pointer-events-none absolute inset-0 book-3d-spine-crease" />
                    </div>
                  </Link>

                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <Link
                        href={`/livres/${item.slug}`}
                        className="font-editorial text-xl font-bold text-[#1C1824] hover:text-[#6D478E] transition-colors"
                      >
                        {item.title}
                      </Link>
                      <p className="text-xs text-[#625B70] mt-1">
                        {item.authorName}
                      </p>
                      <p className="text-sm font-semibold text-[#8B61B0] mt-1.5 tabular-nums">
                        {formatMGA(item.priceMinor)} / unité
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-4 mt-4 border-t border-[#A77CC3]/12">
                      <div className="inline-flex items-center rounded-full bg-[#F7F3FC] border border-[#A77CC3]/22">
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item.bookId, item.quantity - 1)
                          }
                          className="p-2 text-[#625B70] hover:text-[#1C1824] cursor-pointer"
                          aria-label="Diminuer la quantité"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-3 text-sm font-bold text-[#1C1824] tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item.bookId, item.quantity + 1)
                          }
                          disabled={item.quantity >= item.availableQty}
                          className="p-2 text-[#625B70] hover:text-[#1C1824] disabled:opacity-40 cursor-pointer"
                          aria-label="Augmenter la quantité"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="flex items-center gap-4">
                        <span className="text-lg font-bold text-[#1C1824] tabular-nums">
                          {formatMGA((item.priceMinor ?? 0) * item.quantity)}
                        </span>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.bookId)}
                          className="p-2 rounded-full text-[#625B70] hover:bg-rose-50 hover:text-rose-600 transition cursor-pointer"
                          aria-label="Supprimer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Sticky Pearl-Glass Summary Card */}
            <aside className="lg:col-span-4 rounded-[28px] jupiter-glass-card p-6 sm:p-7 space-y-5 lg:sticky lg:top-28">
              <h2 className="font-editorial text-2xl font-bold text-[#1C1824]">
                Récapitulatif
              </h2>

              <form onSubmit={handleApplyCoupon} className="space-y-2.5">
                <label className="text-xs font-semibold text-[#625B70] flex items-center gap-1.5">
                  <Tag className="w-3.5 h-3.5 text-[#8B61B0]" /> Code
                  promotionnel
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) =>
                      setCouponInput(e.target.value.toUpperCase())
                    }
                    placeholder="EX : JUPITER10"
                    className="flex-1 rounded-full bg-white border border-[#A77CC3]/25 px-4 py-2.5 text-xs text-[#1C1824] focus:outline-none focus:ring-2 focus:ring-[#B9A1E6]/40"
                  />
                  <button
                    type="submit"
                    className="rounded-full bg-[#1C1824] hover:bg-[#312A3E] px-4 py-2.5 text-xs font-semibold text-white transition cursor-pointer"
                  >
                    Appliquer
                  </button>
                </div>
                {couponFeedback && (
                  <p
                    className={`text-xs font-semibold ${
                      couponFeedback.valid
                        ? "text-emerald-700"
                        : "text-rose-600"
                    }`}
                  >
                    {couponFeedback.message}
                  </p>
                )}
              </form>

              <div className="space-y-2.5 text-sm border-t border-[#A77CC3]/15 pt-4">
                <div className="flex justify-between text-[#625B70]">
                  <span>Sous-total</span>
                  <span className="font-semibold text-[#1C1824] tabular-nums">
                    {formatMGA(subtotalMinor)}
                  </span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-emerald-700">
                    <span>Remise promo</span>
                    <span className="font-semibold tabular-nums">
                      -{formatMGA(discount)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between text-[#625B70]">
                  <span>Livraison</span>
                  <span className="text-xs">Calculée à l&apos;étape suivante</span>
                </div>
                <div className="flex justify-between text-xl font-bold text-[#1C1824] border-t border-[#A77CC3]/15 pt-3.5">
                  <span>Total estimé</span>
                  <span className="tabular-nums">
                    {formatMGA(totalEstimated)}
                  </span>
                </div>
              </div>

              <Link
                href="/commande"
                className="w-full inline-flex items-center justify-center gap-2 rounded-full jupiter-gradient-bg px-6 py-3.5 text-sm font-semibold text-white shadow-[0_14px_30px_-10px_rgba(152,107,189,0.85)] hover:opacity-95 transition"
              >
                Passer à la commande <ArrowRight className="w-4 h-4" />
              </Link>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}
