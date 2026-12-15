"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Minus, Plus, ShoppingBag, Tag, Trash2 } from "lucide-react";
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
      message: `Code ${data.code} appliqué (-${formatMGA(data.discountMinor || 0)})`,
    });
    try {
      sessionStorage.setItem("jupiter_pending_coupon", data.code || "");
    } catch {
      // ignore
    }
  };

  const discount = couponFeedback?.valid ? couponFeedback.discountMinor || 0 : 0;
  const totalEstimated = Math.max(0, subtotalMinor - discount);

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-[#24212B] mb-8">
        Mon panier
      </h1>

      {items.length === 0 ? (
        <div className="rounded-3xl bg-[#FAF9FD] border border-[#A77CC3]/18 p-14 text-center">
          <ShoppingBag className="w-12 h-12 text-[#A77CC3] mx-auto mb-4" />
          <h2 className="font-editorial text-2xl font-bold text-[#24212B] mb-2">
            Votre panier est actuellement vide
          </h2>
          <p className="text-sm text-[#5F596E] mb-6">
            Explorez la librairie Maison d&apos;Édition Jupiter pour trouver votre prochaine lecture.
          </p>
          <Link
            href="/boutique"
            className="inline-flex items-center gap-2 rounded-full jupiter-gradient-bg px-7 py-3 text-sm font-semibold text-white"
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
                className="flex flex-col sm:flex-row gap-4 rounded-2xl bg-white border border-[#A77CC3]/16 p-4 shadow-2xs"
              >
                <Link
                  href={`/livres/${item.slug}`}
                  className="relative w-24 aspect-[3/4] rounded-xl overflow-hidden bg-[#F5F4F8] shrink-0"
                >
                  <Image
                    src={item.coverImageUrl}
                    alt={item.title}
                    fill
                    sizes="96px"
                    className="object-cover"
                  />
                </Link>
                <div className="flex-1 flex flex-col justify-between">
                  <div>
                    <Link
                      href={`/livres/${item.slug}`}
                      className="font-editorial text-lg font-bold text-[#24212B] hover:text-[#A77CC3]"
                    >
                      {item.title}
                    </Link>
                    <p className="text-xs text-[#5F596E] mt-0.5">
                      {item.authorName}
                    </p>
                    <p className="text-sm font-semibold text-[#A77CC3] mt-1">
                      {formatMGA(item.priceMinor)} / unité
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-3 mt-3 border-t border-[#A77CC3]/10">
                    <div className="inline-flex items-center rounded-full bg-[#FAF9FD] border border-[#A77CC3]/25">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.bookId, item.quantity - 1)}
                        className="p-2 text-[#5F596E] hover:text-[#24212B] cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="px-3 text-sm font-bold tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.bookId, item.quantity + 1)}
                        disabled={item.quantity >= item.availableQty}
                        className="p-2 text-[#5F596E] hover:text-[#24212B] disabled:opacity-40 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="flex items-center gap-4">
                      <span className="text-base font-bold text-[#24212B]">
                        {formatMGA((item.priceMinor ?? 0) * item.quantity)}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.bookId)}
                        className="p-1.5 text-[#5F596E] hover:text-rose-600 cursor-pointer"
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

          {/* Summary Card */}
          <div className="lg:col-span-4 rounded-3xl bg-[#FAF9FD] border border-[#A77CC3]/20 p-6 space-y-5">
            <h2 className="font-editorial text-xl font-bold text-[#24212B]">
              Récapitulatif
            </h2>

            <form onSubmit={handleApplyCoupon} className="space-y-2">
              <label className="text-xs font-semibold text-[#5F596E] flex items-center gap-1.5">
                <Tag className="w-3.5 h-3.5 text-[#A77CC3]" /> Code promotionnel
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                  placeholder="EX : JUPITER10"
                  className="flex-1 rounded-full bg-white border border-[#A77CC3]/25 px-4 py-2 text-xs text-[#24212B]"
                />
                <button
                  type="submit"
                  className="rounded-full bg-[#24212B] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
                >
                  Appliquer
                </button>
              </div>
              {couponFeedback && (
                <p
                  className={`text-xs font-medium ${
                    couponFeedback.valid ? "text-emerald-700" : "text-rose-600"
                  }`}
                >
                  {couponFeedback.message}
                </p>
              )}
            </form>

            <div className="space-y-2.5 text-sm border-t border-[#A77CC3]/15 pt-4">
              <div className="flex justify-between text-[#5F596E]">
                <span>Sous-total</span>
                <span className="font-semibold text-[#24212B]">
                  {formatMGA(subtotalMinor)}
                </span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Remise promo</span>
                  <span className="font-semibold">-{formatMGA(discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#5F596E]">
                <span>Livraison</span>
                <span>Calculée à l&apos;étape suivante</span>
              </div>
              <div className="flex justify-between text-lg font-bold text-[#24212B] border-t border-[#A77CC3]/15 pt-3">
                <span>Total estimé</span>
                <span>{formatMGA(totalEstimated)}</span>
              </div>
            </div>

            <Link
              href="/commande"
              className="w-full inline-flex items-center justify-center gap-2 rounded-full jupiter-gradient-bg px-6 py-3.5 text-sm font-semibold text-white shadow-md hover:opacity-95 transition"
            >
              Passer à la commande <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
