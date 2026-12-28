"use client";

import React, { useEffect, useState } from "react";
import {
  CheckCircle2,
  KeyRound,
  Lock,
  Save,
  ShieldCheck,
  Upload,
} from "lucide-react";
import type { SiteSettingsBundle } from "@/lib/settings";
import type { PublicPaymentMethodOption } from "@/lib/payments/payment-service";
import type { MaskedPapiConfigSummary } from "@/lib/payments/papi-config";
import type { MaskedGoogleOAuthSummary } from "@/lib/auth/google-config";
import { PaymentMethodLogo } from "@/components/payments/PaymentMethodLogo";
import { PasswordInput } from "@/components/ui/PasswordInput";

export default function AdminParametresPage() {
  const [settings, setSettings] = useState<SiteSettingsBundle | null>(null);
  const [paymentMethods, setPaymentMethods] = useState<
    PublicPaymentMethodOption[]
  >([]);
  const [papiConfig, setPapiConfig] = useState<MaskedPapiConfigSummary | null>(
    null
  );
  const [googleOAuth, setGoogleOAuth] =
    useState<MaskedGoogleOAuthSummary | null>(null);
  const [canManagePaymentSecrets, setCanManagePaymentSecrets] = useState(false);

  const [papiApiKeyInput, setPapiApiKeyInput] = useState("");
  const [papiWebhookInput, setPapiWebhookInput] = useState("");
  const [papiBaseUrlInput, setPapiBaseUrlInput] = useState(
    "https://app.papi.mg/engine/api"
  );
  const [papiEnabledInput, setPapiEnabledInput] = useState(true);
  const [savingPapi, setSavingPapi] = useState(false);
  const [papiSavedMsg, setPapiSavedMsg] = useState("");
  const [papiErrorMsg, setPapiErrorMsg] = useState("");

  const [googleClientIdInput, setGoogleClientIdInput] = useState("");
  const [googleClientSecretInput, setGoogleClientSecretInput] = useState("");
  const [googleEnabledInput, setGoogleEnabledInput] = useState(true);
  const [savingGoogle, setSavingGoogle] = useState(false);
  const [googleSavedMsg, setGoogleSavedMsg] = useState("");
  const [googleErrorMsg, setGoogleErrorMsg] = useState("");

  const [saved, setSaved] = useState(false);

  useEffect(() => {
    (async () => {
      const res = await fetch("/api/admin/settings", { cache: "no-store" });
      if (res.ok) {
        const d = (await res.json()) as {
          settings: SiteSettingsBundle;
          paymentMethods: PublicPaymentMethodOption[];
          papiConfig?: MaskedPapiConfigSummary | null;
          googleOAuth?: MaskedGoogleOAuthSummary | null;
          canManagePaymentSecrets?: boolean;
        };
        setSettings(d.settings);
        setPaymentMethods(d.paymentMethods);
        if (d.papiConfig) {
          setPapiConfig(d.papiConfig);
          setPapiBaseUrlInput(d.papiConfig.baseUrl);
          setPapiEnabledInput(d.papiConfig.enabled);
        }
        if (d.googleOAuth) {
          setGoogleOAuth(d.googleOAuth);
          setGoogleEnabledInput(d.googleOAuth.enabled);
        }
        setCanManagePaymentSecrets(Boolean(d.canManagePaymentSecrets));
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

  const handleSavePapiKeys = async (e: React.FormEvent) => {
    e.preventDefault();
    setPapiSavedMsg("");
    setPapiErrorMsg("");
    setSavingPapi(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          group: "PAYMENT_SECRETS",
          papiConfig: {
            apiKey: papiApiKeyInput.trim() || undefined,
            webhookSecret: papiWebhookInput.trim() || undefined,
            baseUrl: papiBaseUrlInput.trim() || "https://app.papi.mg/engine/api",
            enabled: papiEnabledInput,
          },
        }),
      });
      const d = (await res.json()) as {
        papiConfig?: MaskedPapiConfigSummary;
        paymentMethods?: PublicPaymentMethodOption[];
        error?: string;
      };
      if (!res.ok) {
        setPapiErrorMsg(d.error || "Erreur lors de l'enregistrement des clés.");
        return;
      }
      if (d.papiConfig) setPapiConfig(d.papiConfig);
      if (d.paymentMethods) setPaymentMethods(d.paymentMethods);
      setPapiApiKeyInput("");
      setPapiWebhookInput("");
      setPapiSavedMsg(
        "Clés Papi.mg chiffrées et activées immédiatement sur la boutique !"
      );
    } catch {
      setPapiErrorMsg("Erreur réseau.");
    } finally {
      setSavingPapi(false);
    }
  };

  const handleSaveGoogleOAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setGoogleSavedMsg("");
    setGoogleErrorMsg("");
    setSavingGoogle(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          group: "AUTH_SECRETS",
          googleOAuth: {
            clientId: googleClientIdInput.trim() || undefined,
            clientSecret: googleClientSecretInput.trim() || undefined,
            enabled: googleEnabledInput,
          },
        }),
      });
      const d = (await res.json()) as {
        googleOAuth?: MaskedGoogleOAuthSummary;
        error?: string;
      };
      if (!res.ok) {
        setGoogleErrorMsg(
          d.error || "Erreur lors de l'enregistrement Google OAuth."
        );
        return;
      }
      if (d.googleOAuth) setGoogleOAuth(d.googleOAuth);
      setGoogleClientIdInput("");
      setGoogleClientSecretInput("");
      setGoogleSavedMsg(
        "Connexion Google OAuth enregistrée et activée immédiatement !"
      );
    } catch {
      setGoogleErrorMsg("Erreur réseau.");
    } finally {
      setSavingGoogle(false);
    }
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

      {/* Payment Gateways Configuration & Encrypted SUPER_ADMIN Vault */}
      <div className="rounded-2xl bg-white border border-[#A77CC3]/18 p-6 space-y-5 shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-[#A77CC3]" />
            <h2 className="font-editorial text-xl font-bold text-[#24212B]">
              Passerelle de paiement Papi.mg
            </h2>
          </div>
          {papiConfig && (
            <span
              className={`rounded-full px-3 py-1 text-[11px] font-bold ${
                papiConfig.apiKeyConfigured
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-amber-50 text-amber-700"
              }`}
            >
              Source active :{" "}
              {papiConfig.source === "env"
                ? "Variables serveur (.env / Hostinger)"
                : papiConfig.source === "database"
                ? "Coffre chiffré MySQL"
                : "Aucune clé configurée"}
            </span>
          )}
        </div>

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
                    <p className="text-xs font-bold text-[#24212B]">
                      {pm.label}
                    </p>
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

        {canManagePaymentSecrets && (
          <form
            onSubmit={handleSavePapiKeys}
            className="rounded-2xl bg-[#FAF9FD] border border-[#A77CC3]/22 p-5 space-y-4"
          >
            <div className="flex items-center gap-2">
              <KeyRound className="w-4 h-4 text-[#A77CC3]" />
              <h3 className="text-sm font-bold text-[#24212B]">
                Configuration sécurisée des clés Papi.mg (SUPER ADMIN)
              </h3>
            </div>
            <p className="text-xs text-[#5F596E]">
              Les clés sont chiffrées côté serveur (AES-256-GCM) en base MySQL
              et ne sont jamais exposées au navigateur. Laissez un champ vide
              pour conserver la clé déjà enregistrée.
            </p>

            {papiSavedMsg && (
              <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-xs font-semibold text-emerald-800 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" /> {papiSavedMsg}
              </div>
            )}
            {papiErrorMsg && (
              <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-2.5 text-xs font-semibold text-rose-700">
                {papiErrorMsg}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#5F596E] mb-1">
                  Clé API Papi.mg (<code>PAPI_API_KEY</code>)
                </label>
                <PasswordInput
                  autoComplete="off"
                  value={papiApiKeyInput}
                  onChange={(e) => setPapiApiKeyInput(e.target.value)}
                  placeholder={
                    papiConfig?.apiKeyConfigured
                      ? `Enregistrée : ${papiConfig.apiKeyMasked}`
                      : "psk_..."
                  }
                  className="w-full rounded-xl bg-white border border-[#A77CC3]/25 px-3.5 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#5F596E] mb-1">
                  Clé signature de paiement (<code>PAPI_WEBHOOK_SECRET</code>)
                </label>
                <PasswordInput
                  autoComplete="off"
                  value={papiWebhookInput}
                  onChange={(e) => setPapiWebhookInput(e.target.value)}
                  placeholder={
                    papiConfig?.webhookSecretConfigured
                      ? `Enregistrée : ${papiConfig.webhookSecretMasked}`
                      : "pwhsec_..."
                  }
                  className="w-full rounded-xl bg-white border border-[#A77CC3]/25 px-3.5 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#5F596E] mb-1">
                  URL de l&apos;API Papi.mg
                </label>
                <input
                  type="url"
                  value={papiBaseUrlInput}
                  onChange={(e) => setPapiBaseUrlInput(e.target.value)}
                  className="w-full rounded-xl bg-white border border-[#A77CC3]/25 px-3.5 py-2 text-sm"
                />
              </div>

              <div className="flex items-end pb-1">
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#24212B] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={papiEnabledInput}
                    onChange={(e) => setPapiEnabledInput(e.target.checked)}
                    className="accent-[#A77CC3] w-4 h-4"
                  />
                  Activer la passerelle Papi.mg sur la boutique
                </label>
              </div>
            </div>

            <button
              type="submit"
              disabled={savingPapi}
              className="inline-flex items-center gap-2 rounded-full jupiter-gradient-bg px-6 py-2.5 text-xs font-semibold text-white cursor-pointer disabled:opacity-60"
            >
              <Lock className="w-3.5 h-3.5" />
              {savingPapi
                ? "Enregistrement sécurisé..."
                : "Enregistrer et activer les clés Papi.mg"}
            </button>
          </form>
        )}
      </div>

      {/* Google OAuth 2.0 Configuration Vault */}
      {canManagePaymentSecrets && (
        <div className="rounded-2xl bg-white border border-[#A77CC3]/18 p-6 space-y-5 shadow-2xs">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <KeyRound className="w-5 h-5 text-[#A77CC3]" />
              <h2 className="font-editorial text-xl font-bold text-[#24212B]">
                Connexion &amp; Inscription avec Google (OAuth 2.0)
              </h2>
            </div>
            {googleOAuth && (
              <span
                className={`rounded-full px-3 py-1 text-[11px] font-bold ${
                  googleOAuth.configured
                    ? "bg-emerald-50 text-emerald-700"
                    : "bg-amber-50 text-amber-700"
                }`}
              >
                {googleOAuth.configured
                  ? `Actif (${googleOAuth.source === "env" ? ".env" : "MySQL chiffré"})`
                  : "Clés Google OAuth à renseigner"}
              </span>
            )}
          </div>

          <div className="rounded-xl bg-[#FAF7FE] border border-[#A77CC3]/18 p-4 text-xs text-[#5F596E] space-y-1.5">
            <p className="font-semibold text-[#24212B]">
              URI de redirection autorisée à renseigner dans Google Cloud Console :
            </p>
            <code className="block rounded-lg bg-white border border-[#A77CC3]/20 px-3 py-2 text-xs font-mono text-[#6D478E] select-all">
              https://edition-jupiter.com/api/auth/google/callback
            </code>
          </div>

          {googleSavedMsg && (
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-xs font-semibold text-emerald-800 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" /> {googleSavedMsg}
            </div>
          )}
          {googleErrorMsg && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-2.5 text-xs font-semibold text-rose-700">
              {googleErrorMsg}
            </div>
          )}

          <form onSubmit={handleSaveGoogleOAuth} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#5F596E] mb-1">
                  Google Client ID (<code>GOOGLE_CLIENT_ID</code>)
                </label>
                <input
                  type="text"
                  autoComplete="off"
                  value={googleClientIdInput}
                  onChange={(e) => setGoogleClientIdInput(e.target.value)}
                  placeholder={
                    googleOAuth?.clientIdConfigured
                      ? `Enregistré : ${googleOAuth.clientIdMasked}`
                      : "xxxx.apps.googleusercontent.com"
                  }
                  className="w-full rounded-xl bg-white border border-[#A77CC3]/25 px-3.5 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#5F596E] mb-1">
                  Google Client Secret (<code>GOOGLE_CLIENT_SECRET</code>)
                </label>
                <PasswordInput
                  autoComplete="off"
                  value={googleClientSecretInput}
                  onChange={(e) => setGoogleClientSecretInput(e.target.value)}
                  placeholder={
                    googleOAuth?.clientSecretConfigured
                      ? `Enregistré : ${googleOAuth.clientSecretMasked}`
                      : "GOCSPX-..."
                  }
                  className="w-full rounded-xl bg-white border border-[#A77CC3]/25 px-3.5 py-2 text-sm"
                />
              </div>
            </div>

            <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#24212B] cursor-pointer">
              <input
                type="checkbox"
                checked={googleEnabledInput}
                onChange={(e) => setGoogleEnabledInput(e.target.checked)}
                className="accent-[#A77CC3] w-4 h-4"
              />
              Activer la connexion &amp; inscription avec Google
            </label>

            <div>
              <button
                type="submit"
                disabled={savingGoogle}
                className="inline-flex items-center gap-2 rounded-full jupiter-gradient-bg px-6 py-2.5 text-xs font-semibold text-white cursor-pointer disabled:opacity-60"
              >
                <Lock className="w-3.5 h-3.5" />
                {savingGoogle
                  ? "Enregistrement sécurisé..."
                  : "Enregistrer la configuration Google OAuth"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
