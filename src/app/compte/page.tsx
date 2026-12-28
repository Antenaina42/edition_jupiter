"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  Heart,
  KeyRound,
  LogOut,
  Package,
  ShieldCheck,
  Truck,
  User as UserIcon,
} from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import {
  formatMGA,
  ORDER_STATUS_LABELS,
  PAYMENT_STATUS_LABELS,
} from "@/lib/constants";
import { PaymentMethodLogo } from "@/components/payments/PaymentMethodLogo";
import {
  PasswordInput,
  PasswordMatchHint,
} from "@/components/ui/PasswordInput";

interface ClientOrder {
  id: string;
  orderNumber: string;
  totalMinor: number;
  orderStatus: string;
  paymentStatus: string;
  paymentMethod: string;
  deliveryMethodName: string;
  createdAt: string;
  items: {
    id: string;
    titleSnapshot: string;
    quantity: number;
    lineTotalMinor: number;
  }[];
  shipments: {
    status: string;
    carrierName: string | null;
    trackingNumber: string | null;
  }[];
}

interface FavoriteRow {
  id: string;
  book: {
    id: string;
    slug: string;
    title: string;
    coverImageUrl: string;
    priceMinor: number | null;
    author: { name: string };
  };
}

export default function CompteClientPage() {
  const router = useRouter();
  const { user, authLoading, logout, refreshUser } = useStore();
  const [tab, setTab] = useState<
    "orders" | "favorites" | "profile" | "password"
  >("orders");
  const [orders, setOrders] = useState<ClientOrder[]>([]);
  const [favorites, setFavorites] = useState<FavoriteRow[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<ClientOrder | null>(null);

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phone, setPhone] = useState("");
  const [profileMsg, setProfileMsg] = useState("");

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [pwdMsg, setPwdMsg] = useState("");
  const [pwdError, setPwdError] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const sp = new URLSearchParams(window.location.search);
    const t = sp.get("tab");
    if (t === "orders" || t === "favorites" || t === "profile" || t === "password") {
      setTab(t);
    }
  }, []);

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace("/connexion?next=/compte");
      return;
    }
    if (user) {
      setFirstName(user.firstName);
      setLastName(user.lastName);
      setPhone(user.phone || "");
      void (async () => {
        const [oRes, fRes] = await Promise.all([
          fetch("/api/account/orders", { cache: "no-store" }),
          fetch("/api/account/favorites", { cache: "no-store" }),
        ]);
        if (oRes.ok) {
          const d = (await oRes.json()) as { orders: ClientOrder[] };
          setOrders(d.orders);
        }
        if (fRes.ok) {
          const d = (await fRes.json()) as { favorites: FavoriteRow[] };
          setFavorites(d.favorites);
        }
      })();
    }
  }, [authLoading, user, router]);

  if (authLoading || !user) {
    return (
      <div className="py-24 text-center text-sm text-[#625B70]">
        Chargement de votre espace client...
      </div>
    );
  }

  const isAdmin =
    user.roleCode === "SUPER_ADMIN" ||
    user.roleCode === "ADMIN" ||
    user.roleCode === "GESTIONNAIRE";

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileMsg("");
    const res = await fetch("/api/account/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ firstName, lastName, phone }),
    });
    if (res.ok) {
      await refreshUser();
      setProfileMsg("Informations mises à jour !");
    } else {
      setProfileMsg("Erreur lors de la mise à jour.");
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwdMsg("");
    setPwdError(false);

    if (newPassword !== confirmNewPassword) {
      setPwdError(true);
      setPwdMsg("Les nouveaux mots de passe ne correspondent pas.");
      return;
    }

    const res = await fetch("/api/account/password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ currentPassword, newPassword, confirmNewPassword }),
    });
    const data = (await res.json()) as { message?: string; error?: string };
    setPwdError(!res.ok);
    setPwdMsg(data.message || data.error || "");
    if (res.ok) {
      setCurrentPassword("");
      setNewPassword("");
      setConfirmNewPassword("");
    }
  };

  const handleRemoveFav = async (bookId: string) => {
    const res = await fetch("/api/account/favorites", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ bookId }),
    });
    if (res.ok) {
      setFavorites((prev) => prev.filter((f) => f.book.id !== bookId));
    }
  };

  return (
    <div className="relative overflow-x-clip">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[880px] h-[300px] rounded-full blur-3xl opacity-50"
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(185,161,230,0.34), rgba(230,166,200,0.22) 55%, transparent 74%)",
        }}
      />

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-8">
        {/* Welcome Banner with Jupiter Monogram */}
        <div className="rounded-[32px] jupiter-glass-card bg-gradient-to-r from-[#FAF6FE] via-white/95 to-[#FCF1F7] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-white border border-[#A77CC3]/25 flex items-center justify-center shadow-xs shrink-0">
              <Image
                src="/images/jupiter-monogram.png"
                alt="Monogramme Jupiter"
                width={48}
                height={48}
                className="object-contain"
              />
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#8B61B0]">
                Espace Client Jupiter
              </p>
              <h1 className="font-editorial text-2xl sm:text-3xl font-bold text-[#1C1824]">
                Bienvenue, {user.firstName} {user.lastName}
              </h1>
              <p className="text-xs text-[#625B70] mt-0.5">{user.email}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {isAdmin && (
              <Link
                href="/admin"
                className="inline-flex items-center gap-1.5 rounded-full jupiter-gradient-bg px-5 py-2.5 text-xs font-semibold text-white shadow-[0_10px_24px_-10px_rgba(152,107,189,0.8)]"
              >
                <ShieldCheck className="w-4 h-4" /> Ouvrir le Back-Office
              </Link>
            )}
            <button
              type="button"
              onClick={async () => {
                await logout();
                router.push("/");
              }}
              className="inline-flex items-center gap-1.5 rounded-full bg-white border border-[#A77CC3]/30 px-4 py-2.5 text-xs font-semibold text-[#1C1824] hover:bg-[#F5F0FC] transition cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" /> Déconnexion
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap gap-2">
          {[
            {
              id: "orders",
              label: `Mes commandes (${orders.length})`,
              icon: Package,
            },
            {
              id: "favorites",
              label: `Mes favoris (${favorites.length})`,
              icon: Heart,
            },
            { id: "profile", label: "Mes informations", icon: UserIcon },
            { id: "password", label: "Mot de passe", icon: KeyRound },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id as typeof tab)}
                className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold transition cursor-pointer border ${
                  tab === t.id
                    ? "jupiter-gradient-bg text-white border-transparent shadow-[0_10px_22px_-10px_rgba(152,107,189,0.85)]"
                    : "bg-white/90 text-[#625B70] border-[#A77CC3]/20 hover:border-[#A77CC3]/45 hover:text-[#1C1824]"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {t.label}
              </button>
            );
          })}
        </div>

        {/* TAB: ORDERS */}
        {tab === "orders" && (
          <div className="space-y-4">
            {orders.length === 0 ? (
              <div className="rounded-[28px] jupiter-glass-card p-12 text-center">
                <p className="font-editorial text-2xl font-bold text-[#1C1824] mb-2">
                  Aucune commande pour le moment
                </p>
                <Link
                  href="/boutique"
                  className="inline-block rounded-full jupiter-gradient-bg px-6 py-3 text-xs font-semibold text-white mt-3 shadow-xs"
                >
                  Explorer la librairie
                </Link>
              </div>
            ) : (
              orders.map((order) => {
                const shipment = order.shipments[0];
                const isOpen = selectedOrder?.id === order.id;
                return (
                  <div
                    key={order.id}
                    className="rounded-[24px] jupiter-glass-card p-5 sm:p-6 space-y-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <p className="text-sm font-bold text-[#1C1824]">
                          Commande {order.orderNumber}
                        </p>
                        <div className="text-xs text-[#625B70] flex flex-wrap items-center gap-2 mt-1">
                          <span>
                            {new Date(order.createdAt).toLocaleDateString(
                              "fr-FR"
                            )}
                          </span>
                          <span>—</span>
                          <PaymentMethodLogo
                            method={order.paymentMethod}
                            size="xs"
                            showLabel
                          />
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-[#F5F0FC] px-3 py-1 text-xs font-semibold text-[#6D478E]">
                          {ORDER_STATUS_LABELS[order.orderStatus] ||
                            order.orderStatus}
                        </span>
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${
                            order.paymentStatus === "SUCCESS"
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-amber-50 text-amber-700"
                          }`}
                        >
                          {PAYMENT_STATUS_LABELS[order.paymentStatus] ||
                            order.paymentStatus}
                        </span>
                        <span className="text-base font-bold text-[#1C1824] ml-2 tabular-nums">
                          {formatMGA(order.totalMinor)}
                        </span>
                      </div>
                    </div>

                    {shipment && (
                      <div className="flex flex-wrap items-center gap-3 text-xs text-[#625B70] bg-[#FAF6FE] border border-[#A77CC3]/15 rounded-2xl px-4 py-2.5">
                        <Truck className="w-4 h-4 text-[#8B61B0]" />
                        <span>
                          Livraison :{" "}
                          <strong className="text-[#1C1824]">
                            {order.deliveryMethodName}
                          </strong>
                        </span>
                        {shipment.trackingNumber && (
                          <span>
                            • Suivi ({shipment.carrierName || "Transporteur"}) :{" "}
                            <strong className="text-[#1C1824]">
                              {shipment.trackingNumber}
                            </strong>
                          </span>
                        )}
                      </div>
                    )}

                    <div className="flex items-center justify-between pt-2 border-t border-[#A77CC3]/12">
                      <button
                        type="button"
                        onClick={() =>
                          setSelectedOrder(isOpen ? null : order)
                        }
                        className="text-xs font-semibold text-[#8B61B0] hover:underline cursor-pointer"
                      >
                        {isOpen
                          ? "Masquer le détail"
                          : "Voir le détail des articles"}
                      </button>
                      <Link
                        href={`/commande/confirmation/${order.orderNumber}`}
                        className="text-xs font-semibold text-[#1C1824] hover:text-[#8B61B0]"
                      >
                        Récapitulatif / Facture
                      </Link>
                    </div>

                    {isOpen && (
                      <div className="pt-2 space-y-2 text-xs">
                        {order.items.map((item) => (
                          <div
                            key={item.id}
                            className="flex justify-between py-1.5 border-b border-[#A77CC3]/10 last:border-0"
                          >
                            <span>
                              {item.titleSnapshot} × {item.quantity}
                            </span>
                            <span className="font-semibold tabular-nums">
                              {formatMGA(item.lineTotalMinor)}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* TAB: FAVORITES */}
        {tab === "favorites" && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {favorites.length === 0 ? (
              <div className="col-span-full rounded-[28px] jupiter-glass-card p-12 text-center text-sm text-[#625B70]">
                Vous n&apos;avez pas encore enregistré d&apos;ouvrage en favori.
              </div>
            ) : (
              favorites.map((fav) => (
                <div
                  key={fav.id}
                  className="flex gap-4 rounded-[24px] jupiter-glass-card p-4"
                >
                  <Link
                    href={`/livres/${fav.book.slug}`}
                    className="relative w-18 aspect-[3/4] rounded-r-[6px] rounded-l-[2px] overflow-hidden bg-white shadow-xs shrink-0"
                  >
                    <Image
                      src={fav.book.coverImageUrl}
                      alt={fav.book.title}
                      fill
                      unoptimized
                      sizes="80px"
                      className="object-cover"
                    />
                    <div className="pointer-events-none absolute inset-0 book-3d-spine-crease" />
                  </Link>
                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <Link
                        href={`/livres/${fav.book.slug}`}
                        className="font-editorial text-base font-bold text-[#1C1824] hover:text-[#6D478E] line-clamp-2"
                      >
                        {fav.book.title}
                      </Link>
                      <p className="text-xs text-[#625B70] mt-0.5">
                        {fav.book.author.name}
                      </p>
                    </div>
                    <div className="flex items-center justify-between pt-2">
                      <span className="text-xs font-bold text-[#1C1824] tabular-nums">
                        {formatMGA(fav.book.priceMinor)}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemoveFav(fav.book.id)}
                        className="text-xs font-medium text-rose-600 hover:underline cursor-pointer"
                      >
                        Retirer
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* TAB: PROFILE */}
        {tab === "profile" && (
          <form
            onSubmit={handleSaveProfile}
            className="max-w-lg rounded-[28px] jupiter-glass-card p-6 sm:p-7 space-y-4"
          >
            <h2 className="font-editorial text-2xl font-bold text-[#1C1824]">
              Mes informations personnelles
            </h2>
            {profileMsg && (
              <p className="text-xs font-semibold text-[#8B61B0]">
                {profileMsg}
              </p>
            )}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#625B70] mb-1.5">
                  Prénom
                </label>
                <input
                  type="text"
                  required
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className="w-full rounded-2xl bg-white border border-[#A77CC3]/25 px-4 py-2.5 text-sm text-[#1C1824] focus:outline-none focus:ring-2 focus:ring-[#B9A1E6]/40"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#625B70] mb-1.5">
                  Nom
                </label>
                <input
                  type="text"
                  required
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className="w-full rounded-2xl bg-white border border-[#A77CC3]/25 px-4 py-2.5 text-sm text-[#1C1824] focus:outline-none focus:ring-2 focus:ring-[#B9A1E6]/40"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#625B70] mb-1.5">
                Téléphone
              </label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full rounded-2xl bg-white border border-[#A77CC3]/25 px-4 py-2.5 text-sm text-[#1C1824] focus:outline-none focus:ring-2 focus:ring-[#B9A1E6]/40"
              />
            </div>
            <button
              type="submit"
              className="rounded-full jupiter-gradient-bg px-6 py-3 text-xs font-semibold text-white shadow-[0_12px_24px_-10px_rgba(152,107,189,0.8)] cursor-pointer"
            >
              Enregistrer les modifications
            </button>
          </form>
        )}

        {/* TAB: PASSWORD */}
        {tab === "password" && (
          <form
            onSubmit={handleChangePassword}
            className="max-w-lg rounded-[28px] jupiter-glass-card p-6 sm:p-7 space-y-4"
          >
            <h2 className="font-editorial text-2xl font-bold text-[#1C1824]">
              Modification du mot de passe
            </h2>
            {pwdMsg && (
              <p
                className={`text-xs font-semibold ${
                  pwdError ? "text-rose-600" : "text-emerald-700"
                }`}
              >
                {pwdMsg}
              </p>
            )}
            <div>
              <label className="block text-xs font-semibold text-[#625B70] mb-1.5">
                Mot de passe actuel
              </label>
              <PasswordInput
                required
                autoComplete="current-password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="w-full rounded-2xl bg-white border border-[#A77CC3]/25 px-4 py-2.5 text-sm text-[#1C1824] focus:outline-none focus:ring-2 focus:ring-[#B9A1E6]/40"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#625B70] mb-1.5">
                Nouveau mot de passe (min. 8 caractères)
              </label>
              <PasswordInput
                required
                minLength={8}
                autoComplete="new-password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full rounded-2xl bg-white border border-[#A77CC3]/25 px-4 py-2.5 text-sm text-[#1C1824] focus:outline-none focus:ring-2 focus:ring-[#B9A1E6]/40"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#625B70] mb-1.5">
                Confirmer le nouveau mot de passe
              </label>
              <PasswordInput
                required
                minLength={8}
                autoComplete="new-password"
                placeholder="Retapez le nouveau mot de passe"
                value={confirmNewPassword}
                onChange={(e) => setConfirmNewPassword(e.target.value)}
                className="w-full rounded-2xl bg-white border border-[#A77CC3]/25 px-4 py-2.5 text-sm text-[#1C1824] focus:outline-none focus:ring-2 focus:ring-[#B9A1E6]/40"
              />
              <PasswordMatchHint
                password={newPassword}
                confirmPassword={confirmNewPassword}
              />
            </div>
            <button
              type="submit"
              disabled={
                Boolean(confirmNewPassword) && newPassword !== confirmNewPassword
              }
              className="rounded-full jupiter-gradient-bg px-6 py-3 text-xs font-semibold text-white shadow-[0_12px_24px_-10px_rgba(152,107,189,0.8)] disabled:opacity-60 cursor-pointer"
            >
              Mettre à jour le mot de passe
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
