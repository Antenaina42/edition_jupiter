"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, Save, ShieldCheck, Upload } from "lucide-react";
import type { SiteSettingsBundle } from "@/lib/settings";
import type { PublicPaymentMethodOption } from "@/lib/payments/payment-service";
import { PaymentMethodLogo } from "@/components/payments/PaymentMethodLogo";

export default function AdminParametresPage() {
  const [settings, setSettings] = useState<SiteSettingsBundle | null>(null);
  const [paymentMethods, setPaymentMethods] = useState<PublicPaymentMethodOption[]>([]);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    (async () => {
      const res = await fetch("/api/admin/settings", { cache: "no-store" });
      if (res.ok) {
        const d = (await res.json()) as {
          settings: SiteSettingsBundle;
          paymentMethods: PublicPaymentMethodOption[];
        };
        setSettings(d.settings);
        setPaymentMethods(d.paymentMethods);
      }
    })();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    setSaved(false);
    const res = await fetch("/api/admin/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ group: "GENERAL", updates: settings }),
    });
    if (res.ok) setSaved(true);
  };

  const handleLogoUpload = async (file: File) => {
    const fd = new FormData();
    fd.append("file", file);
    fd.append("kind", "image");
    const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
    const d = (await res.json()) as { url?: string };
    if (res.ok && d.url && settings) {
      setSettings({ ...settings, logoUrl: d.url });
    }
  };

  if (!settings) {
    return <div className="py-16 text-sm text-[#5F596E]">Chargement...</div>;
  }

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#A77CC3]">
          Configuration système
        </p>
        <h1 className="font-editorial text-3xl font-bold text-[#24212B]">
          Paramètres généraux
        </h1>
      </div>

      {saved && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-xs font-semibold text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" /> Paramètres enregistrés !
        </div>
      )}

      <form
        onSubmit={handleSave}
        className="rounded-2xl bg-white border border-[#A77CC3]/18 p-6 space-y-5 shadow-2xs"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#5F596E] mb-1">
              Nom de la boutique
            </label>
            <input
              type="text"
              value={settings.shopName}
              onChange={(e) =>
                setSettings({ ...settings, shopName: e.target.value })
              }
              className="w-full rounded-xl border border-[#A77CC3]/25 px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#5F596E] mb-1">
              Devise principale
            </label>
            <input
              type="text"
              value={settings.currency}
              onChange={(e) =>
                setSettings({ ...settings, currency: e.target.value })
              }
              className="w-full rounded-xl border border-[#A77CC3]/25 px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#5F596E] mb-1">
              Langue par défaut
            </label>
            <input
              type="text"
              value={settings.defaultLanguage}
              onChange={(e) =>
                setSettings({ ...settings, defaultLanguage: e.target.value })
              }
              className="w-full rounded-xl border border-[#A77CC3]/25 px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#5F596E] mb-1">
              Réservation temporaire de stock (minutes)
            </label>
            <input
              type="number"
              min={5}
              max={120}
              value={settings.stockReservationMinutes}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  stockReservationMinutes: Number(e.target.value || 20),
                })
              }
              className="w-full rounded-xl border border-[#A77CC3]/25 px-3.5 py-2 text-sm"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <div className="flex-1 min-w-[220px]">
            <label className="block text-xs font-semibold text-[#5F596E] mb-1">
              Logo URL
            </label>
            <input
              type="text"
              value={settings.logoUrl}
              onChange={(e) =>
                setSettings({ ...settings, logoUrl: e.target.value })
              }
              className="w-full rounded-xl border border-[#A77CC3]/25 px-3.5 py-2 text-xs"
            />
          </div>
          <label className="inline-flex items-center gap-1.5 rounded-full bg-[#FAF9FD] border border-[#A77CC3]/30 px-4 py-2 text-xs font-semibold text-[#A77CC3] mt-4 cursor-pointer">
            <Upload className="w-3.5 h-3.5" /> Téléverser un logo
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void handleLogoUpload(f);
              }}
            />
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[#A77CC3]/15">
          <div>
            <label className="block text-xs font-semibold text-[#5F596E] mb-1">
              Meta Title SEO par défaut
            </label>
            <input
              type="text"
              value={settings.seoTitle}
              onChange={(e) =>
                setSettings({ ...settings, seoTitle: e.target.value })
              }
              className="w-full rounded-xl border border-[#A77CC3]/25 px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#5F596E] mb-1">
              Meta Description SEO par défaut
            </label>
            <input
              type="text"
              value={settings.seoDescription}
              onChange={(e) =>
                setSettings({ ...settings, seoDescription: e.target.value })
              }
              className="w-full rounded-xl border border-[#A77CC3]/25 px-3.5 py-2 text-sm"
            />
          </div>
        </div>

        <button
          type="submit"
          className="inline-flex items-center gap-2 rounded-full jupiter-gradient-bg px-6 py-2.5 text-xs font-semibold text-white cursor-pointer"
        >
          <Save className="w-4 h-4" /> Enregistrer les paramètres
        </button>
      </form>

      {/* Payment Gateways Configuration Overview */}
      <div className="rounded-2xl bg-white border border-[#A77CC3]/18 p-6 space-y-4">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-[#A77CC3]" />
          <h2 className="font-editorial text-xl font-bold text-[#24212B]">
            État des passerelles de paiement (.env serveur)
          </h2>
        </div>
        <p className="text-xs text-[#5F596E]">
          Pour des raisons de sécurité, les clés secrètes API et secrets webhooks se configurent exclusivement dans le fichier <code>.env</code> côté serveur.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {paymentMethods
            .filter((pm) => pm.method !== "STRIPE_CARD" || pm.configured)
            .map((pm) => (
            <div
              key={pm.method}
              className="rounded-xl bg-[#FAF9FD] border border-[#A77CC3]/15 p-4 flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3">
                <PaymentMethodLogo method={pm.method} size="md" />
                <div>
                  <p className="text-xs font-bold text-[#24212B]">{pm.label}</p>
                  <p className="text-[11px] text-[#5F596E]">
                    Fournisseur : {pm.provider}
                  </p>
                  {pm.disabledReason && (
                    <p className="text-[11px] text-amber-700 mt-0.5">
                      {pm.disabledReason}
                    </p>
                  )}
                </div>
              </div>
              <span
                className={`rounded-full px-2.5 py-1 text-[10px] font-bold shrink-0 ${
                  pm.configured
                    ? "bg-emerald-50 text-emerald-700"
                    : "bg-amber-50 text-amber-700"
                }`}
              >
                {pm.configured ? "Prêt" : "Clé manquante / Off"}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
