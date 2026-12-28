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
  LogIn,
  ShieldCheck,
  Tag,
  Truck,
  UserPlus,
} from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import { formatMGA } from "@/lib/constants";
import { PaymentMethodLogo } from "@/components/payments/PaymentMethodLogo";
import {
  PasswordInput,
  PasswordMatchHint,
} from "@/components/ui/PasswordInput";
import {
  GoogleAuthButton,
  getGoogleOAuthErrorMessage,
} from "@/components/auth/GoogleAuthButton";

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
  method:
    | "MVOLA"
    | "ORANGE_MONEY"
    | "AIRTEL_MONEY"
    | "CARD_HOSTED"
    | "STRIPE_CARD";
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
  const { user, authLoading, refreshUser, items, subtotalMinor, clearCart } =
    useStore();

  const [authTab, setAuthTab] = useState<"register" | "login">("register");
  const [authFirstName, setAuthFirstName] = useState("");
  const [authLastName, setAuthLastName] = useState("");
  const [authEmail, setAuthEmail] = useState("");
  const [authPhone, setAuthPhone] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authConfirmPassword, setAuthConfirmPassword] = useState("");
  const [authSubmitting, setAuthSubmitting] = useState(false);
  const [authError, setAuthError] = useState("");

  useEffect(() => {
    if (typeof window === "undefined") return;
    const sp = new URLSearchParams(window.location.search);
    const gErr = getGoogleOAuthErrorMessage(sp.get("google_error"));
    if (gErr) setAuthError(gErr);
  }, []);

  const handleCheckoutRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    if (authPassword.length < 8) {
      setAuthError("Le mot de passe doit contenir au moins 8 caractères.");
      return;
    }
    if (authPassword !== authConfirmPassword) {
      setAuthError("Les deux mots de passe ne correspondent pas.");
      return;
    }
    setAuthSubmitting(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName: authFirstName,
          lastName: authLastName,
          email: authEmail,
          phone: authPhone,
          password: authPassword,
          confirmPassword: authConfirmPassword,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setAuthError(data.error || "Impossible de créer votre compte.");
        setAuthSubmitting(false);
        return;
      }
      await refreshUser();
      setAuthSubmitting(false);
    } catch {
      setAuthError("Erreur réseau.");
      setAuthSubmitting(false);
    }
  };

  const handleCheckoutLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    setAuthSubmitting(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: authEmail, password: authPassword }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setAuthError(data.error || "Identifiants invalides.");
        setAuthSubmitting(false);
        return;
      }
      await refreshUser();
      setAuthSubmitting(false);
    } catch {
      setAuthError("Erreur réseau.");
      setAuthSubmitting(false);
    }
  };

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
    setCouponStatus(
      `Code ${data.code} appliqué (-${formatMGA(data.discountMinor || 0)})`
    );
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
          payerPhone: selectedPayment?.requiresPhone
            ? payerPhone || phone
            : undefined,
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

  const inputClass =
    "w-full rounded-2xl bg-white/95 border border-[#A77CC3]/25 px-4 py-2.5 text-sm text-[#1C1824] focus:outline-none focus:border-[#A77CC3] focus:ring-2 focus:ring-[#B9A1E6]/40 transition";

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-24 text-center">
        <div className="rounded-[32px] jupiter-glass-card p-12">
          <h1 className="font-editorial text-3xl font-bold text-[#1C1824] mb-3">
            Votre panier est vide
          </h1>
          <p className="text-sm text-[#625B70] mb-7">
            Ajoutez au moins un ouvrage avant de procéder à la commande.
          </p>
          <Link
            href="/boutique"
            className="inline-flex items-center gap-2 rounded-full jupiter-gradient-bg px-7 py-3.5 text-sm font-semibold text-white shadow-[0_14px_30px_-10px_rgba(152,107,189,0.8)]"
          >
            Retour à la boutique
          </Link>
        </div>
      </div>
    );
  }

  if (authLoading) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-24 text-center text-sm text-[#625B70]">
        Vérification de votre compte client...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="relative overflow-x-clip">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[880px] h-[320px] rounded-full blur-3xl opacity-50"
          style={{
            background:
              "radial-gradient(ellipse at center, rgba(185,161,230,0.34), rgba(230,166,200,0.22) 55%, transparent 74%)",
          }}
        />
        <div className="relative mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
          <div className="mb-8">
            <Link
              href="/panier"
              className="inline-flex items-center gap-1.5 rounded-full bg-white/90 border border-[#A77CC3]/22 px-3.5 py-1.5 text-xs font-semibold text-[#6D478E] hover:bg-[#F5F0FC] transition mb-4"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Retour au panier
            </Link>
            <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-[#1C1824] tracking-tight">
              Créez votre compte pour commander
            </h1>
            <p className="text-sm text-[#625B70] mt-2">
              Un compte client est requis pour suivre votre commande, retrouver
              vos factures et sécuriser votre paiement. Votre panier ({items.length}{" "}
              article{items.length > 1 ? "s" : ""}) est conservé.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7 rounded-[28px] jupiter-glass-card p-6 sm:p-8 space-y-5">
              <div className="grid grid-cols-2 gap-2 rounded-full bg-[#F4EFFB] p-1 border border-[#A77CC3]/18">
                <button
                  type="button"
                  onClick={() => {
                    setAuthTab("register");
                    setAuthError("");
                  }}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-full py-2.5 text-xs font-bold transition cursor-pointer ${
                    authTab === "register"
                      ? "jupiter-gradient-bg text-white shadow-xs"
                      : "text-[#625B70] hover:text-[#1C1824]"
                  }`}
                >
                  <UserPlus className="w-3.5 h-3.5" /> Créer un compte
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthTab("login");
                    setAuthError("");
                  }}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-full py-2.5 text-xs font-bold transition cursor-pointer ${
                    authTab === "login"
                      ? "jupiter-gradient-bg text-white shadow-xs"
                      : "text-[#625B70] hover:text-[#1C1824]"
                  }`}
                >
                  <LogIn className="w-3.5 h-3.5" /> J&apos;ai déjà un compte
                </button>
              </div>

              {authError && (
                <div className="rounded-2xl bg-rose-50 border border-rose-200 px-4 py-3 text-xs font-medium text-rose-700 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{authError}</span>
                </div>
              )}

              <GoogleAuthButton
                mode={authTab === "register" ? "signup" : "login"}
                nextPath="/commande"
                fromPath="/commande"
                onUnavailableMessage={(msg) => setAuthError(msg)}
              />

              <div className="relative flex items-center gap-3">
                <div className="h-px flex-1 bg-[#A77CC3]/20" />
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#625B70]">
                  ou par email
                </span>
                <div className="h-px flex-1 bg-[#A77CC3]/20" />
              </div>

              {authTab === "register" ? (
                <form onSubmit={handleCheckoutRegister} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#625B70] mb-1.5">
                        Prénom *
                      </label>
                      <input
                        type="text"
                        required
                        value={authFirstName}
                        onChange={(e) => setAuthFirstName(e.target.value)}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#625B70] mb-1.5">
                        Nom *
                      </label>
                      <input
                        type="text"
                        required
                        value={authLastName}
                        onChange={(e) => setAuthLastName(e.target.value)}
                        className={inputClass}
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#625B70] mb-1.5">
                        Adresse email *
                      </label>
                      <input
                        type="email"
                        required
                        value={authEmail}
                        onChange={(e) => setAuthEmail(e.target.value)}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#625B70] mb-1.5">
                        Téléphone *
                      </label>
                      <input
                        type="tel"
                        required
                        placeholder="034 00 000 00"
                        value={authPhone}
                        onChange={(e) => setAuthPhone(e.target.value)}
                        className={inputClass}
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#625B70] mb-1.5">
                      Mot de passe * (min. 8 caractères)
                    </label>
                    <PasswordInput
                      required
                      minLength={8}
                      autoComplete="new-password"
                      value={authPassword}
                      onChange={(e) => setAuthPassword(e.target.value)}
                      leftIcon={<Lock className="w-4 h-4" />}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#625B70] mb-1.5">
                      Confirmer le mot de passe *
                    </label>
                    <PasswordInput
                      required
                      minLength={8}
                      autoComplete="new-password"
                      placeholder="Retapez votre mot de passe"
                      value={authConfirmPassword}
                      onChange={(e) => setAuthConfirmPassword(e.target.value)}
                      leftIcon={<Lock className="w-4 h-4" />}
                      className={inputClass}
                    />
                    <PasswordMatchHint
                      password={authPassword}
                      confirmPassword={authConfirmPassword}
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={
                      authSubmitting ||
                      (Boolean(authConfirmPassword) &&
                        authPassword !== authConfirmPassword)
                    }
                    className="w-full inline-flex items-center justify-center gap-2 rounded-full jupiter-gradient-bg py-3.5 text-sm font-semibold text-white shadow-[0_14px_30px_-10px_rgba(152,107,189,0.85)] disabled:opacity-60 cursor-pointer"
                  >
                    {authSubmitting
                      ? "Création du compte..."
                      : "Créer mon compte et continuer la commande"}
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </form>
              ) : (
                <form onSubmit={handleCheckoutLogin} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#625B70] mb-1.5">
                      Adresse email *
                    </label>
                    <input
                      type="email"
                      required
                      value={authEmail}
                      onChange={(e) => setAuthEmail(e.target.value)}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="text-xs font-semibold text-[#625B70]">
                        Mot de passe *
                      </label>
                      <Link
                        href="/mot-de-passe-oublie"
                        className="text-xs font-medium text-[#8B61B0] hover:underline"
                      >
                        Mot de passe oublié ?
                      </Link>
                    </div>
                    <PasswordInput
                      required
                      autoComplete="current-password"
                      value={authPassword}
                      onChange={(e) => setAuthPassword(e.target.value)}
                      leftIcon={<Lock className="w-4 h-4" />}
                      className={inputClass}
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={authSubmitting}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-full jupiter-gradient-bg py-3.5 text-sm font-semibold text-white shadow-[0_14px_30px_-10px_rgba(152,107,189,0.85)] disabled:opacity-60 cursor-pointer"
                  >
                    {authSubmitting
                      ? "Connexion..."
                      : "Se connecter et continuer la commande"}
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </form>
              )}
            </div>

            <aside className="lg:col-span-5 rounded-[28px] jupiter-glass-card p-6 sm:p-7 space-y-4">
              <h2 className="font-editorial text-2xl font-bold text-[#1C1824]">
                Votre panier ({items.length})
              </h2>
              <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                {items.map((item) => (
                  <div
                    key={item.bookId}
                    className="flex items-center gap-3 p-2 rounded-2xl bg-white/80 border border-[#A77CC3]/12"
                  >
                    <div className="relative w-11 h-15 rounded-r-[5px] rounded-l-[2px] overflow-hidden bg-white shadow-xs shrink-0">
                      <Image
                        src={item.coverImageUrl}
                        alt={item.title}
                        fill
                        unoptimized
                        sizes="44px"
                        className="object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold text-[#1C1824] line-clamp-1">
                        {item.title}
                      </p>
                      <p className="text-[11px] text-[#625B70]">
                        Qté : {item.quantity}
                      </p>
                    </div>
                    <span className="text-xs font-bold text-[#1C1824] tabular-nums">
                      {formatMGA((item.priceMinor ?? 0) * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>
              <div className="border-t border-[#A77CC3]/15 pt-3 flex justify-between text-base font-bold text-[#1C1824]">
                <span>Sous-total</span>
                <span className="tabular-nums">{formatMGA(subtotalMinor)}</span>
              </div>
            </aside>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative overflow-x-clip">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[880px] h-[320px] rounded-full blur-3xl opacity-50"
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(185,161,230,0.34), rgba(230,166,200,0.22) 55%, transparent 74%)",
        }}
      />

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="mb-8">
          <Link
            href="/panier"
            className="inline-flex items-center gap-1.5 rounded-full bg-white/90 border border-[#A77CC3]/22 px-3.5 py-1.5 text-xs font-semibold text-[#6D478E] hover:bg-[#F5F0FC] transition mb-4"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Retour au panier
          </Link>
          <h1 className="font-editorial text-3xl sm:text-5xl font-bold text-[#1C1824] tracking-tight">
            Finaliser votre commande
          </h1>
        </div>

        {/* Stepper */}
        <div className="grid grid-cols-3 gap-3 mb-10">
          {[
            { num: 1, title: "Coordonnées" },
            { num: 2, title: "Livraison" },
            { num: 3, title: "Paiement" },
          ].map((s) => {
            const isActive = step === s.num;
            const isDone = step > s.num;
            return (
              <button
                key={s.num}
                type="button"
                onClick={() => {
                  if (s.num < step) setStep(s.num as 1 | 2 | 3);
                }}
                className={`rounded-2xl px-4 py-3.5 text-left border transition cursor-pointer ${
                  isActive
                    ? "jupiter-glass-card border-[#A77CC3] text-[#1C1824] shadow-[0_14px_30px_-16px_rgba(152,107,189,0.55)]"
                    : isDone
                    ? "bg-emerald-50/70 border-emerald-200 text-emerald-800"
                    : "bg-white/70 border-[#A77CC3]/16 text-[#625B70]"
                }`}
              >
                <div className="flex items-center gap-2.5 text-xs sm:text-sm font-bold">
                  {isDone ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  ) : (
                    <span
                      className={`w-6 h-6 rounded-full flex items-center justify-center text-xs shrink-0 ${
                        isActive
                          ? "jupiter-gradient-bg text-white"
                          : "bg-[#F4EFFB] text-[#625B70]"
                      }`}
                    >
                      {s.num}
                    </span>
                  )}
                  <span className="truncate">{s.title}</span>
                </div>
              </button>
            );
          })}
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
              <div className="rounded-[28px] jupiter-glass-card p-6 sm:p-8 space-y-5">
                <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-[#1C1824]">
                  Informations client &amp; livraison
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#625B70] mb-1.5">
                      Prénom *
                    </label>
                    <input
                      type="text"
                      required
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#625B70] mb-1.5">
                      Nom *
                    </label>
                    <input
                      type="text"
                      required
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#625B70] mb-1.5">
                      Email *
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#625B70] mb-1.5">
                      Téléphone *
                    </label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="034 00 000 00"
                      className={inputClass}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#625B70] mb-1.5">
                    Adresse complète *
                  </label>
                  <input
                    type="text"
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Lot, quartier, repère..."
                    className={inputClass}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#625B70] mb-1.5">
                      Ville *
                    </label>
                    <input
                      type="text"
                      required
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#625B70] mb-1.5">
                      Région *
                    </label>
                    <input
                      type="text"
                      required
                      value={region}
                      onChange={(e) => setRegion(e.target.value)}
                      className={inputClass}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#625B70] mb-1.5">
                    Instructions de livraison (facultatif)
                  </label>
                  <textarea
                    rows={2}
                    value={deliveryNotes}
                    onChange={(e) => setDeliveryNotes(e.target.value)}
                    placeholder="Disponibilité horaire, point de repère..."
                    className={inputClass}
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
                        setErrorMsg(
                          "Veuillez renseigner tous les champs obligatoires."
                        );
                        return;
                      }
                      setErrorMsg("");
                      setStep(2);
                    }}
                    className="inline-flex items-center gap-2 rounded-full jupiter-gradient-bg px-7 py-3.5 text-sm font-semibold text-white shadow-[0_14px_30px_-10px_rgba(152,107,189,0.8)] hover:opacity-95 transition cursor-pointer"
                  >
                    Choisir la livraison <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* ÉTAPE 2 : LIVRAISON */}
            {step === 2 && (
              <div className="rounded-[28px] jupiter-glass-card p-6 sm:p-8 space-y-5">
                <div className="flex items-center gap-3">
                  <span className="w-10 h-10 rounded-2xl bg-[#F5F0FC] flex items-center justify-center text-[#8B61B0]">
                    <Truck className="w-5 h-5" />
                  </span>
                  <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-[#1C1824]">
                    Mode de livraison
                  </h2>
                </div>

                {loadingMeta ? (
                  <p className="text-sm text-[#625B70]">
                    Chargement des tarifs...
                  </p>
                ) : (
                  <div className="space-y-3">
                    {zones.map((z) => (
                      <label
                        key={z.id}
                        className={`flex items-start justify-between gap-4 rounded-2xl border p-4 cursor-pointer transition ${
                          deliveryZoneId === z.id
                            ? "bg-[#FAF6FE] border-[#A77CC3] shadow-[0_10px_24px_-14px_rgba(152,107,189,0.55)]"
                            : "bg-white/90 border-[#A77CC3]/18 hover:border-[#A77CC3]/45"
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
                            <p className="text-sm font-bold text-[#1C1824]">
                              {z.name}
                            </p>
                            <p className="text-xs text-[#625B70] mt-0.5">
                              Délai estimé : {z.estimatedDelay}
                            </p>
                            {z.description && (
                              <p className="text-xs text-[#625B70]/85 mt-1">
                                {z.description}
                              </p>
                            )}
                          </div>
                        </div>
                        <span className="text-sm font-bold text-[#1C1824] shrink-0 tabular-nums">
                          {z.feeMinor === 0
                            ? "Gratuit"
                            : formatMGA(z.feeMinor)}
                        </span>
                      </label>
                    ))}
                  </div>
                )}

                <div className="flex items-center justify-between pt-2">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="rounded-full bg-white border border-[#A77CC3]/30 px-5 py-2.5 text-sm font-semibold text-[#1C1824] hover:bg-[#F5F0FC] transition cursor-pointer"
                  >
                    Précédent
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep(3)}
                    className="inline-flex items-center gap-2 rounded-full jupiter-gradient-bg px-7 py-3.5 text-sm font-semibold text-white shadow-[0_14px_30px_-10px_rgba(152,107,189,0.8)] hover:opacity-95 transition cursor-pointer"
                  >
                    Choisir le paiement <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* ÉTAPE 3 : PAIEMENT */}
            {step === 3 && (
              <div className="rounded-[28px] jupiter-glass-card p-6 sm:p-8 space-y-5">
                <div className="flex items-center gap-3">
                  <span className="w-10 h-10 rounded-2xl bg-[#F5F0FC] flex items-center justify-center text-[#8B61B0]">
                    <Lock className="w-5 h-5" />
                  </span>
                  <div>
                    <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-[#1C1824]">
                      Moyen de paiement sécurisé
                    </h2>
                    <p className="text-xs text-[#625B70]">
                      Passerelle unifiée Papi.mg — chiffrement de bout en bout
                    </p>
                  </div>
                </div>

                <div className="space-y-3">
                  {paymentMethods
                    .filter((pm) => pm.method !== "STRIPE_CARD" || pm.available)
                    .map((pm) => {
                      const disabled = !pm.available;
                      const isSelected = paymentMethod === pm.method;
                      return (
                        <label
                          key={pm.method}
                          className={`block rounded-2xl border p-4 transition ${
                            disabled
                              ? "opacity-55 bg-[#F5F4F8] border-gray-200 cursor-not-allowed"
                              : isSelected
                              ? "bg-[#FAF6FE] border-[#A77CC3] shadow-[0_10px_24px_-14px_rgba(152,107,189,0.55)] cursor-pointer"
                              : "bg-white/95 border-[#A77CC3]/18 hover:border-[#A77CC3]/45 cursor-pointer"
                          }`}
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex items-start gap-3.5">
                              <input
                                type="radio"
                                name="paymentMethod"
                                disabled={disabled}
                                checked={isSelected}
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
                                  <span className="text-sm font-bold text-[#1C1824]">
                                    {pm.label}
                                  </span>
                                </div>
                                <p className="text-xs text-[#625B70] mt-1">
                                  {pm.description}
                                </p>
                                {pm.disabledReason && (
                                  <p className="text-[11px] font-medium text-amber-700 mt-1">
                                    {pm.disabledReason}
                                  </p>
                                )}
                              </div>
                            </div>
                            <span className="rounded-full bg-white border border-[#A77CC3]/22 px-2.5 py-0.5 text-[10px] font-semibold text-[#6D478E] shrink-0">
                              {pm.provider}
                            </span>
                          </div>

                          {isSelected && pm.requiresPhone && (
                            <div className="mt-4 pt-3.5 border-t border-[#A77CC3]/15">
                              <label className="block text-xs font-semibold text-[#1C1824] mb-1.5">
                                Numéro {pm.label} à débiter *
                              </label>
                              <input
                                type="tel"
                                required
                                value={payerPhone}
                                onChange={(e) => setPayerPhone(e.target.value)}
                                placeholder="Ex : 034 12 300 01"
                                className="w-full sm:w-72 rounded-2xl bg-white border border-[#A77CC3]/30 px-4 py-2.5 text-sm text-[#1C1824] focus:outline-none focus:ring-2 focus:ring-[#B9A1E6]/40"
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
                    className="rounded-full bg-white border border-[#A77CC3]/30 px-5 py-2.5 text-sm font-semibold text-[#1C1824] hover:bg-[#F5F0FC] transition cursor-pointer"
                  >
                    Précédent
                  </button>
                  <button
                    type="submit"
                    disabled={submitting || !selectedPayment?.configured}
                    className="inline-flex items-center gap-2 rounded-full jupiter-gradient-bg px-8 py-3.5 text-sm font-semibold text-white shadow-[0_14px_30px_-10px_rgba(152,107,189,0.85)] hover:opacity-95 disabled:opacity-50 transition cursor-pointer"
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
          <aside className="lg:col-span-5 rounded-[28px] jupiter-glass-card p-6 sm:p-7 space-y-5 lg:sticky lg:top-28">
            <h2 className="font-editorial text-2xl font-bold text-[#1C1824]">
              Résumé de votre commande
            </h2>

            <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
              {items.map((item) => (
                <div
                  key={item.bookId}
                  className="flex items-center gap-3.5 p-2 rounded-2xl bg-white/80 border border-[#A77CC3]/12"
                >
                  <div className="relative w-12 h-16 rounded-r-[5px] rounded-l-[2px] overflow-hidden bg-white border border-white shadow-xs shrink-0">
                    <Image
                      src={item.coverImageUrl}
                      alt={item.title}
                      fill
                      unoptimized
                      sizes="48px"
                      className="object-cover"
                    />
                    <div className="pointer-events-none absolute inset-0 book-3d-spine-crease" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-[#1C1824] line-clamp-1">
                      {item.title}
                    </p>
                    <p className="text-[11px] text-[#625B70]">
                      Qté : {item.quantity} × {formatMGA(item.priceMinor)}
                    </p>
                  </div>
                  <span className="text-xs font-bold text-[#1C1824] tabular-nums">
                    {formatMGA((item.priceMinor ?? 0) * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-[#A77CC3]/14 space-y-2">
              <label className="text-xs font-semibold text-[#625B70] flex items-center gap-1.5">
                <Tag className="w-3.5 h-3.5 text-[#8B61B0]" /> Code promo
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                  placeholder="Code promotionnel"
                  className="flex-1 rounded-full bg-white border border-[#A77CC3]/25 px-4 py-2 text-xs text-[#1C1824] focus:outline-none focus:ring-2 focus:ring-[#B9A1E6]/40"
                />
                <button
                  type="button"
                  onClick={handleApplyCoupon}
                  className="rounded-full bg-[#1C1824] hover:bg-[#312A3E] px-4 py-2 text-xs font-semibold text-white transition cursor-pointer"
                >
                  OK
                </button>
              </div>
              {couponStatus && (
                <p className="text-xs font-semibold text-[#8B61B0]">
                  {couponStatus}
                </p>
              )}
            </div>

            <div className="space-y-2 text-sm border-t border-[#A77CC3]/14 pt-4">
              <div className="flex justify-between text-[#625B70]">
                <span>Sous-total</span>
                <span className="font-semibold text-[#1C1824] tabular-nums">
                  {formatMGA(subtotalMinor)}
                </span>
              </div>
              {discountMinor > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Réduction</span>
                  <span className="font-semibold tabular-nums">
                    -{formatMGA(discountMinor)}
                  </span>
                </div>
              )}
              <div className="flex justify-between text-[#625B70]">
                <span>Livraison</span>
                <span className="font-semibold text-[#1C1824] tabular-nums">
                  {shippingFee === 0 ? "Gratuit" : formatMGA(shippingFee)}
                </span>
              </div>
              <div className="flex justify-between text-xl font-bold text-[#1C1824] border-t border-[#A77CC3]/14 pt-3.5">
                <span>Total TTC</span>
                <span className="tabular-nums">{formatMGA(totalMinor)}</span>
              </div>
            </div>

            <div className="rounded-2xl bg-[#F7F3FC] border border-[#A77CC3]/16 p-3.5 flex items-start gap-2.5 text-[11px] text-[#625B70] leading-relaxed">
              <ShieldCheck className="w-4 h-4 text-[#8B61B0] shrink-0 mt-0.5" />
              <span>
                Seule la confirmation vérifiée par le serveur du fournisseur de
                paiement valide définitivement la commande.
              </span>
            </div>
          </aside>
        </form>
      </div>
    </div>
  );
}
