"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, Mail, Plus, Save, Trash2, Upload } from "lucide-react";
import type { SiteSettingsBundle } from "@/lib/settings";

interface ContactMsgRow {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  subject: string;
  message: string;
  status: string;
  createdAt: string;
}

interface SubscriberRow {
  id: string;
  email: string;
  source: string;
  subscribedAt: string;
}

export default function AdminContenuPage() {
  const [settings, setSettings] = useState<SiteSettingsBundle | null>(null);
  const [messages, setMessages] = useState<ContactMsgRow[]>([]);
  const [subscribers, setSubscribers] = useState<SubscriberRow[]>([]);
  const [newSubscriberEmail, setNewSubscriberEmail] = useState("");
  const [savedMsg, setSavedMsg] = useState("");
  const [tab, setTab] = useState<"editorial" | "legal" | "messages" | "newsletter">(
    "editorial"
  );

  useEffect(() => {
    (async () => {
      const [sRes, mRes, nRes] = await Promise.all([
        fetch("/api/admin/settings", { cache: "no-store" }),
        fetch("/api/admin/messages", { cache: "no-store" }),
        fetch("/api/admin/newsletter", { cache: "no-store" }),
      ]);
      if (sRes.ok) {
        const d = (await sRes.json()) as { settings: SiteSettingsBundle };
        setSettings(d.settings);
      }
      if (mRes.ok) {
        const d = (await mRes.json()) as { messages: ContactMsgRow[] };
        setMessages(d.messages);
      }
      if (nRes.ok) {
        const d = (await nRes.json()) as { subscribers: SubscriberRow[] };
        setSubscribers(d.subscribers);
      }
    })();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    setSavedMsg("");
    const res = await fetch("/api/admin/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ group: "CONTENT", updates: settings }),
    });
    if (res.ok) {
      setSavedMsg("Contenu enregistré et publié en direct !");
    }
  };

  const handleBannerUpload = async (file: File) => {
    const fd = new FormData();
    fd.append("file", file);
    fd.append("kind", "image");
    const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
    const d = (await res.json()) as { url?: string };
    if (res.ok && d.url && settings) {
      setSettings({ ...settings, heroBannerUrl: d.url });
    }
  };

  const handleUpdateMessageStatus = async (id: string, status: string) => {
    const res = await fetch("/api/admin/messages", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    if (res.ok) {
      setMessages((prev) =>
        prev.map((m) => (m.id === id ? { ...m, status } : m))
      );
    }
  };

  const handleDeleteMessage = async (id: string) => {
    if (!confirm("Supprimer ce message de contact ?")) return;
    const res = await fetch(`/api/admin/messages?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setMessages((prev) => prev.filter((m) => m.id !== id));
    }
  };

  const handleAddSubscriber = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubscriberEmail.trim()) return;
    const res = await fetch("/api/admin/newsletter", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: newSubscriberEmail.trim(), source: "admin" }),
    });
    if (res.ok) {
      const d = (await res.json()) as { subscriber: SubscriberRow };
      setSubscribers((prev) => [
        d.subscriber,
        ...prev.filter((s) => s.id !== d.subscriber.id),
      ]);
      setNewSubscriberEmail("");
    }
  };

  const handleDeleteSubscriber = async (id: string) => {
    if (!confirm("Retirer cet abonné de la newsletter ?")) return;
    const res = await fetch(
      `/api/admin/newsletter?id=${encodeURIComponent(id)}`,
      { method: "DELETE" }
    );
    if (res.ok) {
      setSubscribers((prev) => prev.filter((s) => s.id !== id));
    }
  };

  if (!settings) {
    return <div className="py-16 text-sm text-[#5F596E]">Chargement du contenu...</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#A77CC3]">
          CMS & Communication
        </p>
        <h1 className="font-editorial text-3xl font-bold text-[#24212B]">
          Contenu du site, Messages & Newsletter
        </h1>
      </div>

      <div className="flex flex-wrap gap-2">
        {[
          { id: "editorial", label: "Accueil, Coordonnées & Réseaux" },
          { id: "legal", label: "Pages légales" },
          { id: "messages", label: `Messages reçus (${messages.length})` },
          { id: "newsletter", label: `Abonnés Newsletter (${subscribers.length})` },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id as typeof tab)}
            className={`rounded-full px-4 py-2 text-xs font-semibold cursor-pointer ${
              tab === t.id
                ? "jupiter-gradient-bg text-white"
                : "bg-white border border-[#A77CC3]/20 text-[#24212B]"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {savedMsg && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-xs font-semibold text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          {savedMsg}
        </div>
      )}

      {(tab === "editorial" || tab === "legal") && (
        <form
          onSubmit={handleSave}
          className="rounded-2xl bg-white border border-[#A77CC3]/18 p-6 space-y-5 shadow-2xs"
        >
          {tab === "editorial" && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#5F596E] mb-1">
                    Titre Hero Accueil
                  </label>
                  <input
                    type="text"
                    value={settings.heroTitle}
                    onChange={(e) =>
                      setSettings({ ...settings, heroTitle: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#A77CC3]/25 px-3.5 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#5F596E] mb-1">
                    Slogan de marque
                  </label>
                  <input
                    type="text"
                    value={settings.tagline}
                    onChange={(e) =>
                      setSettings({ ...settings, tagline: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#A77CC3]/25 px-3.5 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#5F596E] mb-1">
                  Description Hero
                </label>
                <textarea
                  rows={2}
                  value={settings.heroDescription}
                  onChange={(e) =>
                    setSettings({ ...settings, heroDescription: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#A77CC3]/25 px-3.5 py-2 text-sm"
                />
              </div>

              <div className="flex flex-wrap items-center gap-4">
                <div className="flex-1 min-w-[240px]">
                  <label className="block text-xs font-semibold text-[#5F596E] mb-1">
                    Image bannière Jupiter
                  </label>
                  <input
                    type="text"
                    value={settings.heroBannerUrl}
                    onChange={(e) =>
                      setSettings({ ...settings, heroBannerUrl: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#A77CC3]/25 px-3.5 py-2 text-xs"
                  />
                </div>
                <label className="inline-flex items-center gap-1.5 rounded-full bg-[#FAF9FD] border border-[#A77CC3]/30 px-4 py-2 text-xs font-semibold text-[#A77CC3] mt-4 cursor-pointer">
                  <Upload className="w-3.5 h-3.5" /> Remplacer la bannière
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) void handleBannerUpload(f);
                    }}
                  />
                </label>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#5F596E] mb-1">
                  Présentation L&apos;univers Jupiter
                </label>
                <textarea
                  rows={3}
                  value={settings.universeText}
                  onChange={(e) =>
                    setSettings({ ...settings, universeText: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#A77CC3]/25 px-3.5 py-2 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[#A77CC3]/15">
                <div>
                  <label className="block text-xs font-semibold text-[#5F596E] mb-1">
                    Email officiel
                  </label>
                  <input
                    type="email"
                    value={settings.email}
                    onChange={(e) =>
                      setSettings({ ...settings, email: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#A77CC3]/25 px-3.5 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#5F596E] mb-1">
                    Adresse
                  </label>
                  <input
                    type="text"
                    value={settings.address}
                    onChange={(e) =>
                      setSettings({ ...settings, address: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#A77CC3]/25 px-3.5 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#5F596E] mb-1">
                    Téléphone principal
                  </label>
                  <input
                    type="text"
                    value={settings.phonePrimary}
                    onChange={(e) =>
                      setSettings({ ...settings, phonePrimary: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#A77CC3]/25 px-3.5 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#5F596E] mb-1">
                    Téléphone secondaire
                  </label>
                  <input
                    type="text"
                    value={settings.phoneSecondary}
                    onChange={(e) =>
                      setSettings({ ...settings, phoneSecondary: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#A77CC3]/25 px-3.5 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#5F596E] mb-1">
                    Facebook
                  </label>
                  <input
                    type="text"
                    value={settings.facebook}
                    onChange={(e) =>
                      setSettings({ ...settings, facebook: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#A77CC3]/25 px-3.5 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#5F596E] mb-1">
                    TikTok
                  </label>
                  <input
                    type="text"
                    value={settings.tiktok}
                    onChange={(e) =>
                      setSettings({ ...settings, tiktok: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#A77CC3]/25 px-3.5 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#5F596E] mb-1">
                    Instagram
                  </label>
                  <input
                    type="text"
                    value={settings.instagram}
                    onChange={(e) =>
                      setSettings({ ...settings, instagram: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#A77CC3]/25 px-3.5 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#5F596E] mb-1">
                    Titre Newsletter
                  </label>
                  <input
                    type="text"
                    value={settings.newsletterTitle}
                    onChange={(e) =>
                      setSettings({ ...settings, newsletterTitle: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#A77CC3]/25 px-3.5 py-2 text-sm"
                  />
                </div>
              </div>
            </>
          )}

          {tab === "legal" && (
            <div className="space-y-4">
              {[
                { key: "legalNotice" as const, label: "Mentions légales" },
                { key: "termsOfSale" as const, label: "Conditions générales de vente" },
                { key: "privacyPolicy" as const, label: "Politique de confidentialité" },
                { key: "shippingPolicy" as const, label: "Politique de livraison" },
                { key: "returnPolicy" as const, label: "Politique de retour et remboursement" },
              ].map((field) => (
                <div key={field.key}>
                  <label className="block text-xs font-semibold text-[#5F596E] mb-1">
                    {field.label}
                  </label>
                  <textarea
                    rows={3}
                    value={settings[field.key]}
                    onChange={(e) =>
                      setSettings({ ...settings, [field.key]: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#A77CC3]/25 px-3.5 py-2 text-sm"
                  />
                </div>
              ))}
            </div>
          )}

          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-full jupiter-gradient-bg px-6 py-2.5 text-xs font-semibold text-white cursor-pointer"
          >
            <Save className="w-4 h-4" /> Enregistrer les modifications
          </button>
        </form>
      )}

      {tab === "messages" && (
        <div className="space-y-3">
          {messages.length === 0 ? (
            <div className="rounded-2xl bg-white border border-[#A77CC3]/18 p-10 text-center text-xs text-[#5F596E]">
              Aucun message reçu.
            </div>
          ) : (
            messages.map((m) => (
              <div
                key={m.id}
                className="rounded-2xl bg-white border border-[#A77CC3]/18 p-5 space-y-2"
              >
                <div className="flex flex-wrap justify-between items-start gap-4">
                  <div>
                    <p className="font-bold text-sm text-[#24212B]">{m.subject}</p>
                    <p className="text-xs text-[#5F596E]">
                      {m.name} ({m.email}) {m.phone ? `• ${m.phone}` : ""}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] text-[#5F596E]">
                      {new Date(m.createdAt).toLocaleString("fr-FR")}
                    </span>
                    <select
                      value={m.status}
                      onChange={(e) =>
                        void handleUpdateMessageStatus(m.id, e.target.value)
                      }
                      className="rounded-lg border border-[#A77CC3]/25 bg-[#FAF9FD] px-2.5 py-1 text-[11px] font-semibold"
                    >
                      <option value="NEW">Nouveau</option>
                      <option value="READ">Lu</option>
                      <option value="REPLIED">Répondu</option>
                      <option value="ARCHIVED">Archivé</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => void handleDeleteMessage(m.id)}
                      title="Supprimer"
                      className="inline-flex items-center rounded-lg bg-rose-50 px-2 py-1 text-xs text-rose-600 hover:bg-rose-100 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <p className="text-sm text-[#24212B] whitespace-pre-line">
                  {m.message}
                </p>
              </div>
            ))
          )}
        </div>
      )}

      {tab === "newsletter" && (
        <div className="space-y-4">
          <form
            onSubmit={handleAddSubscriber}
            className="rounded-2xl bg-white border border-[#A77CC3]/18 p-4 flex flex-wrap items-center gap-3"
          >
            <input
              type="email"
              required
              value={newSubscriberEmail}
              onChange={(e) => setNewSubscriberEmail(e.target.value)}
              placeholder="Ajouter un email abonné..."
              className="flex-1 min-w-[220px] rounded-xl border border-[#A77CC3]/25 px-3.5 py-2 text-sm"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-full jupiter-gradient-bg px-5 py-2 text-xs font-semibold text-white cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Ajouter l&apos;abonné
            </button>
          </form>

          <div className="rounded-2xl bg-white border border-[#A77CC3]/18 overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#FAF9FD] text-xs uppercase text-[#5F596E] border-b border-[#A77CC3]/15">
                <tr>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Source</th>
                  <th className="px-4 py-3">Date d&apos;inscription</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#A77CC3]/10">
                {subscribers.map((s) => (
                  <tr key={s.id}>
                    <td className="px-4 py-3 text-xs font-semibold flex items-center gap-2">
                      <Mail className="w-3.5 h-3.5 text-[#A77CC3]" />
                      {s.email}
                    </td>
                    <td className="px-4 py-3 text-xs text-[#5F596E]">{s.source}</td>
                    <td className="px-4 py-3 text-xs text-[#5F596E]">
                      {new Date(s.subscribedAt).toLocaleDateString("fr-FR")}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => void handleDeleteSubscriber(s.id)}
                        title="Supprimer"
                        className="inline-flex items-center rounded-lg bg-rose-50 px-2.5 py-1.5 text-xs text-rose-600 hover:bg-rose-100 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
