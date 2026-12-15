"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Lock,
  Tag,
  Truck,
} from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import { formatMGA } from "@/lib/constants";
import { PaymentMethodLogo } from "@/components/payments/PaymentMethodLogo";

interface DeliveryZoneItem {
  id: string;
  name: string;
  zoneType: string;
  city: string | null;
  feeMinor: number;
  estimatedDelay: string;
  description: string | null;
}

interface PaymentOptionItem {
  method: "MVOLA" | "ORANGE_MONEY" | "AIRTEL_MONEY" | "CARD_HOSTED" | "STRIPE_CARD";
  label: string;
  description: string;
  provider: string;
  available: boolean;
  configured: boolean;
  requiresPhone: boolean;
  disabledReason?: string;
}

export default function CommandePage() {
  const router = useRouter();
  const { user, items, subtotalMinor, clearCart } = useStore();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [zones, setZones] = useState<DeliveryZoneItem[]>([]);
  const [paymentMethods, setPaymentMethods] = useState<PaymentOptionItem[]>([]);
  const [loadingMeta, setLoadingMeta] = useState(true);

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("Antananarivo");
  const [region, setRegion] = useState("Analamanga");
  const [deliveryNotes, setDeliveryNotes] = useState("");

  const [deliveryZoneId, setDeliveryZoneId] = useState("");
  const [paymentMethod, setPaymentMethod] =
    useState<PaymentOptionItem["method"]>("MVOLA");
  const [payerPhone, setPayerPhone] = useState("");

  const [couponCode, setCouponCode] = useState("");
  const [discountMinor, setDiscountMinor] = useState(0);
  const [couponStatus, setCouponStatus] = useState<string | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [idempotencyKey] = useState(() =>
    typeof crypto !== "undefined" && crypto.randomUUID
      ? crypto.randomUUID()
      : `ord-${Date.now()}-${Math.random().toString(36).slice(2)}`
  );

  useEffect(() => {
    if (user) {
      setFirstName((prev) => prev || user.firstName);
      setLastName((prev) => prev || user.lastName);
      setEmail((prev) => prev || user.email);
      setPhone((prev) => prev || user.phone || "");
      setPayerPhone((prev) => prev || user.phone || "");
    }
  }, [user]);

  useEffect(() => {
    try {
      const savedCoupon = sessionStorage.getItem("jupiter_pending_coupon");
      if (savedCoupon) setCouponCode(savedCoupon);
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const [zRes, pRes] = await Promise.all([
          fetch("/api/delivery-zones", { cache: "no-store" }),
          fetch("/api/payments/methods", { cache: "no-store" }),
        ]);
        if (zRes.ok) {
          const zData = (await zRes.json()) as { zones: DeliveryZoneItem[] };
          setZones(zData.zones);
          if (zData.zones[0]) setDeliveryZoneId(zData.zones[0].id);
        }
        if (pRes.ok) {
          const pData = (await pRes.json()) as { methods: PaymentOptionItem[] };
          setPaymentMethods(pData.methods);
        }
      } finally {
        setLoadingMeta(false);
      }
    })();
  }, []);

  const selectedZone = useMemo(
    () => zones.find((z) => z.id === deliveryZoneId),
    [zones, deliveryZoneId]
  );

  const selectedPayment = useMemo(
    () => paymentMethods.find((m) => m.method === paymentMethod),
    [paymentMethods, paymentMethod]
  );

  const shippingFee = selectedZone?.feeMinor ?? 0;
  const totalMinor = Math.max(0, subtotalMinor - discountMinor + shippingFee);

  const handleApplyCoupon = async () => {
    setCouponStatus(null);
    if (!couponCode.trim() || items.length === 0) return;

    const res = await fetch("/api/coupons/validate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        code: couponCode.trim(),
        items: items.map((i) => ({ bookId: i.bookId, quantity: i.quantity })),
      }),
    });
    const data = (await res.json()) as {
      discountMinor?: number;
      code?: string;
      error?: string;
    };
    if (!res.ok) {
      setDiscountMinor(0);
      setCouponStatus(data.error || "Code invalide.");
      return;
    }
    setDiscountMinor(data.discountMinor || 0);
    setCouponStatus(`Code ${data.code} appliqué (-${formatMGA(data.discountMinor || 0)})`);
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSubmitting(true);

    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerFirstName: firstName,
          customerLastName: lastName,
          customerEmail: email,
          customerPhone: phone,
          shippingAddress: address,
          shippingCity: city,
          shippingRegion: region,
          deliveryNotes,
          deliveryZoneId,
          paymentMethod,
          payerPhone: selectedPayment?.requiresPhone ? payerPhone || phone : undefined,
          couponCode: discountMinor > 0 ? couponCode : undefined,
          idempotencyKey,
          items: items.map((i) => ({ bookId: i.bookId, quantity: i.quantity })),
        }),
      });

      const data = (await res.json()) as {
        orderNumber?: string;
        checkoutUrl?: string | null;
        requiresPhoneConfirmation?: boolean;
        paymentStatus?: string;
        error?: string;
      };

      if (!res.ok || !data.orderNumber) {
        setErrorMsg(data.error || "Impossible d'initier la commande.");
        setSubmitting(false);
        return;
      }

      clearCart();
      try {
        sessionStorage.removeItem("jupiter_pending_coupon");
      } catch {
        // ignore
      }

      if (data.checkoutUrl) {
        window.location.href = data.checkoutUrl;
        return;
      }

      if (data.paymentStatus === "SUCCESS") {
        router.push(`/commande/confirmation/${data.orderNumber}`);
        return;
      }

      router.push(`/commande/paiement-attente/${data.orderNumber}`);
    } catch {
      setErrorMsg("Erreur réseau pendant l'initiation de la commande.");
      setSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="font-editorial text-3xl font-bold text-[#24212B] mb-3">
          Votre panier est vide
        </h1>
        <p className="text-sm text-[#5F596E] mb-6">
          Ajoutez au moins un ouvrage avant de procéder à la commande.
        </p>
        <Link
          href="/boutique"
          className="inline-flex items-center gap-2 rounded-full jupiter-gradient-bg px-6 py-3 text-sm font-semibold text-white"
        >
          Retour à la boutique
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-8">
        <Link
          href="/panier"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#A77CC3] hover:underline mb-3"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Retour au panier
        </Link>
        <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-[#24212B]">
          Finaliser votre commande
        </h1>
      </div>

      {/* Stepper */}
      <div className="grid grid-cols-3 gap-3 mb-10">
        {[
          { num: 1, title: "1. Coordonnées" },
          { num: 2, title: "2. Livraison" },
          { num: 3, title: "3. Paiement" },
        ].map((s) => (
          <button
            key={s.num}
            type="button"
            onClick={() => {
              if (s.num < step) setStep(s.num as 1 | 2 | 3);
            }}
            className={`rounded-2xl px-4 py-3 text-left border transition cursor-pointer ${
              step === s.num
                ? "bg-[#FAF9FD] border-[#A77CC3] text-[#24212B] shadow-xs"
                : step > s.num
                ? "bg-white border-emerald-200 text-emerald-800"
                : "bg-white border-[#A77CC3]/15 text-[#5F596E]"
            }`}
          >
            <div className="flex items-center gap-2 text-xs sm:text-sm font-bold">
              {step > s.num && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
              {s.title}
            </div>
          </button>
        ))}
      </div>

      <form
        onSubmit={handlePlaceOrder}
        className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
      >
        {/* Left: Form Steps */}
        <div className="lg:col-span-7 space-y-6">
          {errorMsg && (
            <div className="rounded-2xl bg-rose-50 border border-rose-200 p-4 flex items-start gap-3 text-sm text-rose-800">
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* ÉTAPE 1 : COORDONNÉES */}
          {step === 1 && (
            <div className="rounded-3xl bg-white border border-[#A77CC3]/18 p-6 sm:p-8 space-y-5 shadow-2xs">
              <h2 className="font-editorial text-2xl font-bold text-[#24212B]">
                Informations client & livraison
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#5F596E] mb-1.5">
                    Prénom *
                  </label>
                  <input
                    type="text"
                    required
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    className="w-full rounded-xl border border-[#A77CC3]/25 px-4 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#5F596E] mb-1.5">
                    Nom *
                  </label>
                  <input
                    type="text"
                    required
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    className="w-full rounded-xl border border-[#A77CC3]/25 px-4 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#5F596E] mb-1.5">
                    Email *
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-xl border border-[#A77CC3]/25 px-4 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#5F596E] mb-1.5">
                    Téléphone *
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="034 00 000 00"
                    className="w-full rounded-xl border border-[#A77CC3]/25 px-4 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#5F596E] mb-1.5">
                  Adresse complète *
                </label>
                <input
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Lot, quartier, repère..."
                  className="w-full rounded-xl border border-[#A77CC3]/25 px-4 py-2.5 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#5F596E] mb-1.5">
                    Ville *
                  </label>
                  <input
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full rounded-xl border border-[#A77CC3]/25 px-4 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#5F596E] mb-1.5">
                    Région *
                  </label>
                  <input
                    type="text"
                    required
                    value={region}
                    onChange={(e) => setRegion(e.target.value)}
                    className="w-full rounded-xl border border-[#A77CC3]/25 px-4 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#5F596E] mb-1.5">
                  Instructions de livraison (facultatif)
                </label>
                <textarea
                  rows={2}
                  value={deliveryNotes}
                  onChange={(e) => setDeliveryNotes(e.target.value)}
                  placeholder="Disponibilité horaire, point de repère..."
                  className="w-full rounded-xl border border-[#A77CC3]/25 px-4 py-2.5 text-sm"
                />
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  onClick={() => {
                    if (
                      !firstName.trim() ||
                      !lastName.trim() ||
                      !email.trim() ||
                      !phone.trim() ||
                      !address.trim()
                    ) {
                      setErrorMsg("Veuillez renseigner tous les champs obligatoires.");
                      return;
                    }
                    setErrorMsg("");
                    setStep(2);
                  }}
                  className="inline-flex items-center gap-2 rounded-full jupiter-gradient-bg px-7 py-3 text-sm font-semibold text-white cursor-pointer"
                >
                  Choisir la livraison <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* ÉTAPE 2 : LIVRAISON */}
          {step === 2 && (
            <div className="rounded-3xl bg-white border border-[#A77CC3]/18 p-6 sm:p-8 space-y-5 shadow-2xs">
              <div className="flex items-center gap-2.5">
                <Truck className="w-5 h-5 text-[#A77CC3]" />
                <h2 className="font-editorial text-2xl font-bold text-[#24212B]">
                  Mode de livraison
                </h2>
              </div>

              {loadingMeta ? (
                <p className="text-sm text-[#5F596E]">Chargement des tarifs...</p>
              ) : (
                <div className="space-y-3">
                  {zones.map((z) => (
                    <label
                      key={z.id}
                      className={`flex items-start justify-between gap-4 rounded-2xl border p-4 cursor-pointer transition ${
                        deliveryZoneId === z.id
                          ? "bg-[#FAF9FD] border-[#A77CC3] shadow-xs"
                          : "bg-white border-[#A77CC3]/18 hover:border-[#A77CC3]/45"
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <input
                          type="radio"
                          name="deliveryZone"
                          checked={deliveryZoneId === z.id}
                          onChange={() => setDeliveryZoneId(z.id)}
                          className="mt-1 accent-[#A77CC3]"
                        />
                        <div>
                          <p className="text-sm font-bold text-[#24212B]">
                            {z.name}
                          </p>
                          <p className="text-xs text-[#5F596E]">
                            Délai estimé : {z.estimatedDelay}
                          </p>
                          {z.description && (
                            <p className="text-xs text-[#5F596E]/85 mt-1">
                              {z.description}
                            </p>
                          )}
                        </div>
                      </div>
                      <span className="text-sm font-bold text-[#24212B] shrink-0">
                        {z.feeMinor === 0 ? "Gratuit" : formatMGA(z.feeMinor)}
                      </span>
                    </label>
                  ))}
                </div>
              )}

              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="rounded-full bg-[#F5F4F8] px-5 py-2.5 text-sm font-semibold text-[#24212B] cursor-pointer"
                >
                  Précédent
                </button>
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="inline-flex items-center gap-2 rounded-full jupiter-gradient-bg px-7 py-3 text-sm font-semibold text-white cursor-pointer"
                >
                  Choisir le paiement <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* ÉTAPE 3 : PAIEMENT */}
          {step === 3 && (
            <div className="rounded-3xl bg-white border border-[#A77CC3]/18 p-6 sm:p-8 space-y-5 shadow-2xs">
              <div className="flex items-center gap-2.5">
                <Lock className="w-5 h-5 text-[#A77CC3]" />
                <h2 className="font-editorial text-2xl font-bold text-[#24212B]">
                  Moyen de paiement sécurisé
                </h2>
              </div>

              <div className="space-y-3">
                {paymentMethods
                  .filter((pm) => pm.method !== "STRIPE_CARD" || pm.available)
                  .map((pm) => {
                  const disabled = !pm.available;
                  return (
                    <label
                      key={pm.method}
                      className={`block rounded-2xl border p-4 transition ${
                        disabled
                          ? "opacity-55 bg-[#F5F4F8] border-gray-200 cursor-not-allowed"
                          : paymentMethod === pm.method
                          ? "bg-[#FAF9FD] border-[#A77CC3] shadow-xs cursor-pointer"
                          : "bg-white border-[#A77CC3]/18 hover:border-[#A77CC3]/45 cursor-pointer"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-3.5">
                          <input
                            type="radio"
                            name="paymentMethod"
                            disabled={disabled}
                            checked={paymentMethod === pm.method}
                            onChange={() => setPaymentMethod(pm.method)}
                            className="mt-2.5 accent-[#A77CC3]"
                          />
                          <PaymentMethodLogo
                            method={pm.method}
                            size="lg"
                            className="mt-0.5"
                          />
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-bold text-[#24212B]">
                                {pm.label}
                              </span>
                            </div>
                            <p className="text-xs text-[#5F596E] mt-1">
                              {pm.description}
                            </p>
                            {pm.disabledReason && (
                              <p className="text-[11px] font-medium text-amber-700 mt-1">
                                {pm.disabledReason}
                              </p>
                            )}
                          </div>
                        </div>
                        <span className="rounded-full bg-white border border-[#A77CC3]/20 px-2.5 py-0.5 text-[10px] font-semibold text-[#5F596E] shrink-0">
                          {pm.provider}
                        </span>
                      </div>

                      {paymentMethod === pm.method && pm.requiresPhone && (
                        <div className="mt-4 pt-3 border-t border-[#A77CC3]/15">
                          <label className="block text-xs font-semibold text-[#24212B] mb-1.5">
                            Numéro {pm.label} à débiter *
                          </label>
                          <input
                            type="tel"
                            required
                            value={payerPhone}
                            onChange={(e) => setPayerPhone(e.target.value)}
                            placeholder="Ex : 034 12 300 01"
                            className="w-full sm:w-72 rounded-xl bg-white border border-[#A77CC3]/30 px-4 py-2 text-sm"
                          />
                        </div>
                      )}
                    </label>
                  );
                })}
              </div>

              <div className="flex items-center justify-between pt-3">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="rounded-full bg-[#F5F4F8] px-5 py-2.5 text-sm font-semibold text-[#24212B] cursor-pointer"
                >
                  Précédent
                </button>
                <button
                  type="submit"
                  disabled={submitting || !selectedPayment?.configured}
                  className="inline-flex items-center gap-2 rounded-full jupiter-gradient-bg px-8 py-3.5 text-sm font-semibold text-white shadow-lg hover:opacity-95 disabled:opacity-50 cursor-pointer"
                >
                  {submitting
                    ? "Initialisation sécurisée..."
                    : `Confirmer et payer ${formatMGA(totalMinor)}`}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right: Order Summary */}
        <aside className="lg:col-span-5 rounded-3xl bg-[#FAF9FD] border border-[#A77CC3]/20 p-6 space-y-5 sticky top-24">
          <h2 className="font-editorial text-xl font-bold text-[#24212B]">
            Résumé de votre commande
          </h2>

          <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
            {items.map((item) => (
              <div key={item.bookId} className="flex items-center gap-3">
                <div className="relative w-12 h-16 rounded-lg overflow-hidden bg-white border border-[#A77CC3]/15 shrink-0">
                  <Image
                    src={item.coverImageUrl}
                    alt={item.title}
                    fill
                    sizes="48px"
                    className="object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-[#24212B] line-clamp-1">
                    {item.title}
                  </p>
                  <p className="text-[11px] text-[#5F596E]">
                    Qté : {item.quantity} × {formatMGA(item.priceMinor)}
                  </p>
                </div>
                <span className="text-xs font-bold text-[#24212B]">
                  {formatMGA((item.priceMinor ?? 0) * item.quantity)}
                </span>
              </div>
            ))}
          </div>

          <div className="pt-3 border-t border-[#A77CC3]/15 space-y-2">
            <label className="text-xs font-semibold text-[#5F596E] flex items-center gap-1">
              <Tag className="w-3.5 h-3.5 text-[#A77CC3]" /> Code promo
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                placeholder="Code promotionnel"
                className="flex-1 rounded-full bg-white border border-[#A77CC3]/25 px-3.5 py-2 text-xs"
              />
              <button
                type="button"
                onClick={handleApplyCoupon}
                className="rounded-full bg-[#24212B] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
              >
                OK
              </button>
            </div>
            {couponStatus && (
              <p className="text-xs font-medium text-[#A77CC3]">{couponStatus}</p>
            )}
          </div>

          <div className="space-y-2 text-sm border-t border-[#A77CC3]/15 pt-4">
            <div className="flex justify-between text-[#5F596E]">
              <span>Sous-total</span>
              <span className="font-semibold text-[#24212B]">
                {formatMGA(subtotalMinor)}
              </span>
            </div>
            {discountMinor > 0 && (
              <div className="flex justify-between text-emerald-700">
                <span>Réduction</span>
                <span className="font-semibold">-{formatMGA(discountMinor)}</span>
              </div>
            )}
            <div className="flex justify-between text-[#5F596E]">
              <span>Livraison</span>
              <span className="font-semibold text-[#24212B]">
                {shippingFee === 0 ? "Gratuit" : formatMGA(shippingFee)}
              </span>
            </div>
            <div className="flex justify-between text-lg font-bold text-[#24212B] border-t border-[#A77CC3]/15 pt-3">
              <span>Total TTC</span>
              <span>{formatMGA(totalMinor)}</span>
            </div>
          </div>

          <p className="text-[11px] text-[#5F596E] leading-relaxed">
            Seule la confirmation vérifiée par le serveur du fournisseur de paiement valide définitivement la commande et décrémente les stocks.
          </p>
        </aside>
      </form>
    </div>
  );
}
