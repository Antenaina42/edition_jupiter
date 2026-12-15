"use client";

import React, { useEffect, useState, useCallback } from "react";
import Image from "next/image";
import {
  CheckCircle2,
  Edit3,
  Plus,
  Search,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { formatMGA, slugify } from "@/lib/constants";

interface BookRow {
  id: string;
  title: string;
  slug: string;
  subtitle: string | null;
  publisher: string;
  isbn: string | null;
  language: string;
  pages: number | null;
  format: string | null;
  publishedDate: string | null;
  shortDescription: string | null;
  description: string | null;
  purchasePriceMinor: number | null;
  priceMinor: number | null;
  promoPriceMinor: number | null;
  manageStock: boolean;
  stockQty: number;
  reservedQty: number;
  lowStockThreshold: number;
  coverImageUrl: string;
  previewPdfUrl: string | null;
  status: "DRAFT" | "PUBLISHED";
  isFeatured: boolean;
  isDemo: boolean;
  priceVerified: boolean;
  seoTitle: string | null;
  seoDescription: string | null;
  author: { id: string; name: string };
  category: { id: string; name: string };
  images: { imageUrl: string }[];
}

interface CategoryOption {
  id: string;
  name: string;
}

const EMPTY_FORM = {
  title: "",
  slug: "",
  subtitle: "",
  authorName: "",
  categoryId: "",
  publisher: "Maison d'Édition Jupiter",
  isbn: "",
  language: "Français",
  pages: "",
  format: "Broché",
  publishedDate: "",
  shortDescription: "",
  description: "",
  purchasePriceMinor: "",
  priceMinor: "",
  promoPriceMinor: "",
  manageStock: false,
  stockQty: "0",
  lowStockThreshold: "5",
  coverImageUrl: "/images/jupiter-monogram.png",
  galleryUrls: [] as string[],
  previewPdfUrl: "",
  status: "PUBLISHED" as "DRAFT" | "PUBLISHED",
  isFeatured: false,
  isDemo: false,
  priceVerified: true,
  seoTitle: "",
  seoDescription: "",
};

export default function AdminBooksPage() {
  const [books, setBooks] = useState<BookRow[]>([]);
  const [categories, setCategories] = useState<CategoryOption[]>([]);
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [bRes, cRes] = await Promise.all([
        fetch(`/api/admin/books?q=${encodeURIComponent(q)}`, { cache: "no-store" }),
        fetch("/api/admin/categories", { cache: "no-store" }),
      ]);
      if (bRes.ok) {
        const d = (await bRes.json()) as { books: BookRow[] };
        setBooks(d.books);
      }
      if (cRes.ok) {
        const d = (await cRes.json()) as { categories: CategoryOption[] };
        setCategories(d.categories);
      }
    } finally {
      setLoading(false);
    }
  }, [q]);

  useEffect(() => {
    void load();
  }, [load]);

  const openCreate = () => {
    setEditingId(null);
    setForm({
      ...EMPTY_FORM,
      categoryId: categories[0]?.id || "",
    });
    setFeedback("");
    setModalOpen(true);
  };

  const openEdit = (b: BookRow) => {
    setEditingId(b.id);
    setForm({
      title: b.title,
      slug: b.slug,
      subtitle: b.subtitle || "",
      authorName: b.author.name,
      categoryId: b.category.id,
      publisher: b.publisher,
      isbn: b.isbn || "",
      language: b.language,
      pages: b.pages ? String(b.pages) : "",
      format: b.format || "",
      publishedDate: b.publishedDate ? b.publishedDate.slice(0, 10) : "",
      shortDescription: b.shortDescription || "",
      description: b.description || "",
      purchasePriceMinor: b.purchasePriceMinor ? String(b.purchasePriceMinor) : "",
      priceMinor: b.priceMinor !== null ? String(b.priceMinor) : "",
      promoPriceMinor: b.promoPriceMinor ? String(b.promoPriceMinor) : "",
      manageStock: b.manageStock,
      stockQty: String(b.stockQty),
      lowStockThreshold: String(b.lowStockThreshold),
      coverImageUrl: b.coverImageUrl,
      galleryUrls: b.images.map((i) => i.imageUrl),
      previewPdfUrl: b.previewPdfUrl || "",
      status: b.status,
      isFeatured: b.isFeatured,
      isDemo: b.isDemo,
      priceVerified: b.priceVerified,
      seoTitle: b.seoTitle || "",
      seoDescription: b.seoDescription || "",
    });
    setFeedback("");
    setModalOpen(true);
  };

  const handleFileUpload = async (
    file: File,
    target: "cover" | "gallery" | "pdf"
  ) => {
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("kind", target === "pdf" ? "pdf" : "image");
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        setFeedback(data.error || "Erreur d'importation.");
        return;
      }
      if (target === "cover") {
        setForm((f) => ({ ...f, coverImageUrl: data.url! }));
      } else if (target === "gallery") {
        setForm((f) => ({ ...f, galleryUrls: [...f.galleryUrls, data.url!] }));
      } else {
        setForm((f) => ({ ...f, previewPdfUrl: data.url! }));
      }
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback("");

    const payload = {
      title: form.title,
      slug: form.slug || slugify(form.title),
      subtitle: form.subtitle || null,
      authorName: form.authorName,
      categoryId: form.categoryId,
      publisher: form.publisher,
      isbn: form.isbn || null,
      language: form.language,
      pages: form.pages ? Number(form.pages) : null,
      format: form.format || null,
      publishedDate: form.publishedDate || null,
      shortDescription: form.shortDescription || null,
      description: form.description || null,
      purchasePriceMinor: form.purchasePriceMinor
        ? Number(form.purchasePriceMinor)
        : null,
      priceMinor: form.priceMinor ? Number(form.priceMinor) : null,
      promoPriceMinor: form.promoPriceMinor ? Number(form.promoPriceMinor) : null,
      manageStock: form.manageStock,
      stockQty: Number(form.stockQty || 0),
      lowStockThreshold: Number(form.lowStockThreshold || 5),
      coverImageUrl: form.coverImageUrl,
      galleryUrls: form.galleryUrls,
      previewPdfUrl: form.previewPdfUrl || null,
      status: form.status,
      isFeatured: form.isFeatured,
      isDemo: form.isDemo,
      priceVerified: form.priceMinor ? true : form.priceVerified,
      seoTitle: form.seoTitle || null,
      seoDescription: form.seoDescription || null,
    };

    try {
      const res = await fetch(
        editingId ? `/api/admin/books/${editingId}` : "/api/admin/books",
        {
          method: editingId ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setFeedback(data.error || "Erreur lors de l'enregistrement.");
        return;
      }
      setModalOpen(false);
      await load();
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (b: BookRow) => {
    await fetch(`/api/admin/books/${b.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        status: b.status === "PUBLISHED" ? "DRAFT" : "PUBLISHED",
      }),
    });
    await load();
  };

  const handleDelete = async (b: BookRow) => {
    if (!confirm(`Supprimer l'ouvrage « ${b.title} » ?`)) return;
    await fetch(`/api/admin/books/${b.id}`, { method: "DELETE" });
    await load();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#A77CC3]">
            Catalogue
          </p>
          <h1 className="font-editorial text-3xl font-bold text-[#24212B]">
            Gestion des livres
          </h1>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-full jupiter-gradient-bg px-5 py-2.5 text-sm font-semibold text-white shadow-sm cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Ajouter un livre
        </button>
      </div>

      <div className="relative max-w-md">
        <Search className="w-4 h-4 text-[#5F596E] absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Rechercher par titre, auteur ou ISBN..."
          className="w-full rounded-full bg-white border border-[#A77CC3]/25 pl-10 pr-4 py-2 text-sm"
        />
      </div>

      <div className="rounded-2xl bg-white border border-[#A77CC3]/18 overflow-x-auto shadow-2xs">
        <table className="w-full text-sm text-left">
          <thead className="bg-[#FAF9FD] text-xs uppercase text-[#5F596E] border-b border-[#A77CC3]/15">
            <tr>
              <th className="px-4 py-3">Livre</th>
              <th className="px-4 py-3">Collection</th>
              <th className="px-4 py-3">Prix</th>
              <th className="px-4 py-3">Stock</th>
              <th className="px-4 py-3">Statut</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#A77CC3]/10">
            {loading ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-xs text-[#5F596E]">
                  Chargement...
                </td>
              </tr>
            ) : (
              books.map((b) => (
                <tr key={b.id} className="hover:bg-[#FAF9FD]/60">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="relative w-10 h-14 rounded-md overflow-hidden bg-[#F5F4F8] shrink-0">
                        <Image
                          src={b.coverImageUrl}
                          alt={b.title}
                          fill
                          sizes="40px"
                          className="object-cover"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold text-[#24212B] line-clamp-1">
                          {b.title}
                        </p>
                        <p className="text-xs text-[#5F596E]">
                          {b.author.name} {b.isbn ? `• ${b.isbn}` : ""}
                        </p>
                        {b.isDemo && (
                          <span className="inline-block mt-0.5 text-[10px] font-semibold text-[#A77CC3]">
                            Démo
                          </span>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs text-[#5F596E]">
                    {b.category.name}
                  </td>
                  <td className="px-4 py-3 text-xs font-semibold">
                    {formatMGA(b.priceMinor)}
                    {b.promoPriceMinor && (
                      <span className="block text-[11px] text-[#A77CC3]">
                        Promo : {formatMGA(b.promoPriceMinor)}
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-xs">
                    {!b.manageStock ? (
                      <span className="inline-flex rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                        À la demande
                      </span>
                    ) : (
                      <>
                        <span
                          className={`font-bold ${
                            b.stockQty - b.reservedQty <= 0
                              ? "text-rose-600"
                              : "text-[#24212B]"
                          }`}
                        >
                          {b.stockQty}
                        </span>
                        {b.reservedQty > 0 && (
                          <span className="text-[11px] text-[#5F596E] block">
                            ({b.reservedQty} rés.)
                          </span>
                        )}
                      </>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => handleToggleStatus(b)}
                      className={`rounded-full px-3 py-1 text-[11px] font-semibold cursor-pointer ${
                        b.status === "PUBLISHED"
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-gray-100 text-[#5F596E]"
                      }`}
                    >
                      {b.status === "PUBLISHED" ? "Publié" : "Brouillon"}
                    </button>
                  </td>
                  <td className="px-4 py-3 text-right whitespace-nowrap space-x-1">
                    <button
                      type="button"
                      onClick={() => openEdit(b)}
                      className="inline-flex items-center gap-1 rounded-lg bg-[#F5F4F8] px-2.5 py-1.5 text-xs font-semibold text-[#24212B] hover:bg-[#EAE5F5] cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" /> Modifier
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(b)}
                      className="inline-flex items-center rounded-lg bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-100 cursor-pointer"
                      aria-label="Supprimer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-[#24212B]/35 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-[#A77CC3]/25 w-full max-w-3xl max-h-[90vh] overflow-y-auto p-6 sm:p-8 shadow-2xl">
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-editorial text-2xl font-bold text-[#24212B]">
                {editingId ? "Modifier le livre" : "Nouvel ouvrage"}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-2 rounded-full hover:bg-[#F5F4F8] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {feedback && (
              <div className="mb-4 rounded-xl bg-rose-50 border border-rose-200 px-4 py-2.5 text-xs font-medium text-rose-700">
                {feedback}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#5F596E] mb-1">
                    Titre du livre *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.title}
                    onChange={(e) =>
                      setForm((f) => ({
                        ...f,
                        title: e.target.value,
                        slug: editingId ? f.slug : slugify(e.target.value),
                      }))
                    }
                    className="w-full rounded-xl border border-[#A77CC3]/25 px-3.5 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#5F596E] mb-1">
                    Slug URL *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.slug}
                    onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))}
                    className="w-full rounded-xl border border-[#A77CC3]/25 px-3.5 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#5F596E] mb-1">
                    Auteur *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.authorName}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, authorName: e.target.value }))
                    }
                    className="w-full rounded-xl border border-[#A77CC3]/25 px-3.5 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#5F596E] mb-1">
                    Collection *
                  </label>
                  <select
                    required
                    value={form.categoryId}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, categoryId: e.target.value }))
                    }
                    className="w-full rounded-xl border border-[#A77CC3]/25 px-3.5 py-2 text-sm"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#5F596E] mb-1">
                    Prix vente (Ar)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={form.priceMinor}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, priceMinor: e.target.value }))
                    }
                    className="w-full rounded-xl border border-[#A77CC3]/25 px-3.5 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#5F596E] mb-1">
                    Prix promo (Ar)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={form.promoPriceMinor}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, promoPriceMinor: e.target.value }))
                    }
                    className="w-full rounded-xl border border-[#A77CC3]/25 px-3.5 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#5F596E] mb-1">
                    Mode de disponibilité
                  </label>
                  <label className="flex items-center gap-2 rounded-xl border border-[#A77CC3]/25 px-3 py-2 text-xs text-[#24212B] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.manageStock}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, manageStock: e.target.checked }))
                      }
                      className="rounded text-[#A77CC3]"
                    />
                    <span>Suivre un stock fixe</span>
                  </label>
                  <p className="text-[11px] text-[#5F596E] mt-1">
                    {form.manageStock
                      ? "Les commandes seront limitées au stock ci-contre."
                      : "Fabrication à la commande (toujours disponible)."}
                  </p>
                </div>
                {form.manageStock && (
                  <>
                    <div>
                      <label className="block text-xs font-semibold text-[#5F596E] mb-1">
                        Stock *
                      </label>
                      <input
                        type="number"
                        min={0}
                        required
                        value={form.stockQty}
                        onChange={(e) =>
                          setForm((f) => ({ ...f, stockQty: e.target.value }))
                        }
                        className="w-full rounded-xl border border-[#A77CC3]/25 px-3.5 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#5F596E] mb-1">
                        Seuil alerte
                      </label>
                      <input
                        type="number"
                        min={0}
                        value={form.lowStockThreshold}
                        onChange={(e) =>
                          setForm((f) => ({
                            ...f,
                            lowStockThreshold: e.target.value,
                          }))
                        }
                        className="w-full rounded-xl border border-[#A77CC3]/25 px-3.5 py-2 text-sm"
                      />
                    </div>
                  </>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#5F596E] mb-1">
                    ISBN
                  </label>
                  <input
                    type="text"
                    value={form.isbn}
                    onChange={(e) => setForm((f) => ({ ...f, isbn: e.target.value }))}
                    className="w-full rounded-xl border border-[#A77CC3]/25 px-3.5 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#5F596E] mb-1">
                    Langue
                  </label>
                  <input
                    type="text"
                    value={form.language}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, language: e.target.value }))
                    }
                    className="w-full rounded-xl border border-[#A77CC3]/25 px-3.5 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#5F596E] mb-1">
                    Éditeur
                  </label>
                  <input
                    type="text"
                    value={form.publisher}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, publisher: e.target.value }))
                    }
                    className="w-full rounded-xl border border-[#A77CC3]/25 px-3.5 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#5F596E] mb-1">
                    Pages
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={form.pages}
                    onChange={(e) => setForm((f) => ({ ...f, pages: e.target.value }))}
                    className="w-full rounded-xl border border-[#A77CC3]/25 px-3.5 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#5F596E] mb-1">
                    Format
                  </label>
                  <input
                    type="text"
                    value={form.format}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, format: e.target.value }))
                    }
                    className="w-full rounded-xl border border-[#A77CC3]/25 px-3.5 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#5F596E] mb-1">
                    Date de publication
                  </label>
                  <input
                    type="date"
                    value={form.publishedDate}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, publishedDate: e.target.value }))
                    }
                    className="w-full rounded-xl border border-[#A77CC3]/25 px-3.5 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#5F596E] mb-1">
                  Description courte
                </label>
                <input
                  type="text"
                  value={form.shortDescription}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, shortDescription: e.target.value }))
                  }
                  className="w-full rounded-xl border border-[#A77CC3]/25 px-3.5 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#5F596E] mb-1">
                  Description complète
                </label>
                <textarea
                  rows={4}
                  value={form.description}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, description: e.target.value }))
                  }
                  className="w-full rounded-xl border border-[#A77CC3]/25 px-3.5 py-2 text-sm"
                />
              </div>

              {/* Cover & Uploads */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-2xl bg-[#FAF9FD] p-4 border border-[#A77CC3]/15">
                <div className="space-y-2">
                  <label className="block text-xs font-semibold text-[#24212B]">
                    Couverture principale *
                  </label>
                  <div className="flex items-center gap-3">
                    {form.coverImageUrl && (
                      <div className="relative w-12 h-16 rounded-lg overflow-hidden border border-[#A77CC3]/25 bg-white shrink-0">
                        <Image
                          src={form.coverImageUrl}
                          alt="Aperçu couverture"
                          fill
                          unoptimized
                          sizes="48px"
                          className="object-cover"
                        />
                      </div>
                    )}
                    <input
                      type="text"
                      required
                      value={form.coverImageUrl}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, coverImageUrl: e.target.value }))
                      }
                      className="w-full rounded-xl bg-white border border-[#A77CC3]/25 px-3 py-1.5 text-xs"
                    />
                  </div>
                  <label className="inline-flex items-center gap-1.5 rounded-full bg-white border border-[#A77CC3]/30 px-3.5 py-1.5 text-xs font-semibold text-[#A77CC3] cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    {uploading ? "Importation..." : "Téléverser une couverture"}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/avif"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) void handleFileUpload(f, "cover");
                      }}
                    />
                  </label>
                </div>

                <div className="space-y-2">
                  <label className="block text-xs font-semibold text-[#24212B]">
                    Aperçu PDF (facultatif)
                  </label>
                  <input
                    type="text"
                    value={form.previewPdfUrl}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, previewPdfUrl: e.target.value }))
                    }
                    placeholder="/uploads/custom/..."
                    className="w-full rounded-xl bg-white border border-[#A77CC3]/25 px-3 py-1.5 text-xs"
                  />
                  <label className="inline-flex items-center gap-1.5 rounded-full bg-white border border-[#A77CC3]/30 px-3.5 py-1.5 text-xs font-semibold text-[#A77CC3] cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    Téléverser un extrait PDF
                    <input
                      type="file"
                      accept="application/pdf"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) void handleFileUpload(f, "pdf");
                      }}
                    />
                  </label>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#5F596E] mb-1">
                    SEO Title
                  </label>
                  <input
                    type="text"
                    value={form.seoTitle}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, seoTitle: e.target.value }))
                    }
                    className="w-full rounded-xl border border-[#A77CC3]/25 px-3.5 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#5F596E] mb-1">
                    SEO Description
                  </label>
                  <input
                    type="text"
                    value={form.seoDescription}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, seoDescription: e.target.value }))
                    }
                    className="w-full rounded-xl border border-[#A77CC3]/25 px-3.5 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-6 text-xs font-semibold text-[#24212B]">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <select
                    value={form.status}
                    onChange={(e) =>
                      setForm((f) => ({
                        ...f,
                        status: e.target.value as "DRAFT" | "PUBLISHED",
                      }))
                    }
                    className="rounded-lg border border-[#A77CC3]/25 px-3 py-1.5"
                  >
                    <option value="PUBLISHED">Statut : Publié</option>
                    <option value="DRAFT">Statut : Brouillon</option>
                  </select>
                </label>

                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isFeatured}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, isFeatured: e.target.checked }))
                    }
                    className="accent-[#A77CC3]"
                  />
                  Mettre en avant
                </label>

                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isDemo}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, isDemo: e.target.checked }))
                    }
                    className="accent-[#A77CC3]"
                  />
                  Fiche de démonstration
                </label>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-[#A77CC3]/15">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-full bg-[#F5F4F8] px-5 py-2.5 text-xs font-semibold text-[#24212B] cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 rounded-full jupiter-gradient-bg px-6 py-2.5 text-xs font-semibold text-white cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  {saving ? "Enregistrement..." : "Enregistrer"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
