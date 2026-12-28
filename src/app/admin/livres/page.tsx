"use client";

import React, { useEffect, useState, useCallback } from "react";
import Image from "next/image";
import {
  BookMarked,
  Box,
  CheckCircle2,
  Crown,
  Edit3,
  FlipHorizontal2,
  Layers,
  Plus,
  Search,
  Sparkles,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import {
  CATALOG_TYPE_LABELS,
  formatMGA,
  slugify,
  type BookCatalogTypeCode,
} from "@/lib/constants";
import { Book3DPreview } from "@/components/three/Book3DPreview";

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
  coverSpreadUrl: string | null;
  spineImageUrl: string | null;
  backCoverImageUrl: string | null;
  previewPdfUrl: string | null;
  catalogType: BookCatalogTypeCode;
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
  catalogType: "JUPITER_EDITION" as BookCatalogTypeCode,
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
  coverSpreadUrl: "",
  spineImageUrl: "",
  backCoverImageUrl: "",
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
  const [catalogFilter, setCatalogFilter] = useState<
    "all" | BookCatalogTypeCode
  >("all");
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [spinePercent, setSpinePercent] = useState(5.2);
  const [previewFlipped, setPreviewFlipped] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadSuccessMsg, setUploadSuccessMsg] = useState("");
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (q.trim()) params.set("q", q.trim());
      if (catalogFilter !== "all") params.set("catalogType", catalogFilter);

      const [bRes, cRes] = await Promise.all([
        fetch(`/api/admin/books?${params.toString()}`, { cache: "no-store" }),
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
  }, [q, catalogFilter]);

  useEffect(() => {
    void load();
  }, [load]);

  const openCreate = () => {
    setEditingId(null);
    setForm({
      ...EMPTY_FORM,
      categoryId: categories[0]?.id || "",
    });
    setSpinePercent(5.2);
    setPreviewFlipped(false);
    setUploadSuccessMsg("");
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
      catalogType: b.catalogType || "LIBRARY_SELECTION",
      publisher: b.publisher,
      isbn: b.isbn || "",
      language: b.language,
      pages: b.pages ? String(b.pages) : "",
      format: b.format || "",
      publishedDate: b.publishedDate ? b.publishedDate.slice(0, 10) : "",
      shortDescription: b.shortDescription || "",
      description: b.description || "",
      purchasePriceMinor: b.purchasePriceMinor
        ? String(b.purchasePriceMinor)
        : "",
      priceMinor: b.priceMinor !== null ? String(b.priceMinor) : "",
      promoPriceMinor: b.promoPriceMinor ? String(b.promoPriceMinor) : "",
      manageStock: b.manageStock,
      stockQty: String(b.stockQty),
      lowStockThreshold: String(b.lowStockThreshold),
      coverImageUrl: b.coverImageUrl,
      coverSpreadUrl: b.coverSpreadUrl || "",
      spineImageUrl: b.spineImageUrl || "",
      backCoverImageUrl: b.backCoverImageUrl || "",
      galleryUrls: b.images.map((i) => i.imageUrl),
      previewPdfUrl: b.previewPdfUrl || "",
      status: b.status,
      isFeatured: b.isFeatured,
      isDemo: b.isDemo,
      priceVerified: b.priceVerified,
      seoTitle: b.seoTitle || "",
      seoDescription: b.seoDescription || "",
    });
    setSpinePercent(5.2);
    setPreviewFlipped(false);
    setUploadSuccessMsg("");
    setFeedback("");
    setModalOpen(true);
  };

  const handleFileUpload = async (
    file: File,
    target: "cover-spread" | "cover" | "spine" | "back" | "gallery" | "pdf"
  ) => {
    setUploading(true);
    setFeedback("");
    setUploadSuccessMsg("");
    try {
      const fd = new FormData();
      fd.append("file", file);
      if (target === "cover-spread") {
        fd.append("kind", "cover-spread");
        fd.append("spinePercent", String(spinePercent));
      } else {
        fd.append("kind", target === "pdf" ? "pdf" : "image");
      }

      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = (await res.json()) as {
        url?: string;
        coverImageUrl?: string;
        spineImageUrl?: string;
        backCoverImageUrl?: string;
        coverSpreadUrl?: string;
        error?: string;
      };

      if (!res.ok || !data.url) {
        setFeedback(data.error || "Erreur d'importation.");
        return;
      }

      if (target === "cover-spread") {
        setForm((f) => ({
          ...f,
          coverImageUrl: data.coverImageUrl || data.url!,
          spineImageUrl: data.spineImageUrl || "",
          backCoverImageUrl: data.backCoverImageUrl || "",
          coverSpreadUrl: data.coverSpreadUrl || "",
        }));
        setUploadSuccessMsg(
          "Planche 3D découpée automatiquement en Face + Tranche + 4e de couverture !"
        );
      } else if (target === "cover") {
        setForm((f) => ({ ...f, coverImageUrl: data.url! }));
      } else if (target === "spine") {
        setForm((f) => ({ ...f, spineImageUrl: data.url! }));
      } else if (target === "back") {
        setForm((f) => ({ ...f, backCoverImageUrl: data.url! }));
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
      catalogType: form.catalogType,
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
      promoPriceMinor: form.promoPriceMinor
        ? Number(form.promoPriceMinor)
        : null,
      manageStock: form.manageStock,
      stockQty: Number(form.stockQty || 0),
      lowStockThreshold: Number(form.lowStockThreshold || 5),
      coverImageUrl: form.coverImageUrl,
      coverSpreadUrl: form.coverSpreadUrl || null,
      spineImageUrl: form.spineImageUrl || null,
      backCoverImageUrl: form.backCoverImageUrl || null,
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
            Catalogue &amp; Couvertures 3D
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

      {/* Search & Catalog Type Filter Row */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#5F596E] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Rechercher par titre, auteur ou ISBN..."
            className="w-full rounded-full bg-white border border-[#A77CC3]/25 pl-10 pr-4 py-2 text-sm"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: "all" as const, label: "Tous", icon: Layers },
            {
              id: "JUPITER_EDITION" as const,
              label: "Éditions Jupiter",
              icon: Crown,
            },
            {
              id: "LIBRARY_SELECTION" as const,
              label: "Sélection Librairie",
              icon: BookMarked,
            },
          ].map((pill) => {
            const Icon = pill.icon;
            const active = catalogFilter === pill.id;
            return (
              <button
                key={pill.id}
                type="button"
                onClick={() => setCatalogFilter(pill.id)}
                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition cursor-pointer border ${
                  active
                    ? "jupiter-gradient-bg text-white border-transparent shadow-xs"
                    : "bg-white text-[#5F596E] border-[#A77CC3]/25 hover:text-[#24212B]"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {pill.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="rounded-2xl bg-white border border-[#A77CC3]/18 overflow-x-auto shadow-2xs">
        <table className="w-full text-sm text-left">
          <thead className="bg-[#FAF9FD] text-xs uppercase text-[#5F596E] border-b border-[#A77CC3]/15">
            <tr>
              <th className="px-4 py-3">Livre</th>
              <th className="px-4 py-3">Type / 3D</th>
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
                <td
                  colSpan={7}
                  className="px-4 py-8 text-center text-xs text-[#5F596E]"
                >
                  Chargement...
                </td>
              </tr>
            ) : books.length === 0 ? (
              <tr>
                <td
                  colSpan={7}
                  className="px-4 py-8 text-center text-xs text-[#5F596E]"
                >
                  Aucun livre ne correspond à ce filtre.
                </td>
              </tr>
            ) : (
              books.map((b) => {
                const isJupiter = b.catalogType === "JUPITER_EDITION";
                const has3D = Boolean(b.spineImageUrl && b.backCoverImageUrl);
                return (
                  <tr key={b.id} className="hover:bg-[#FAF9FD]/60">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="relative w-10 h-14 rounded-md overflow-hidden bg-[#F5F4F8] shrink-0 border border-[#A77CC3]/15">
                          <Image
                            src={b.coverImageUrl}
                            alt={b.title}
                            fill
                            unoptimized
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
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-col gap-1 items-start">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                            isJupiter
                              ? "jupiter-gradient-bg text-white"
                              : "bg-[#F5F4F8] text-[#5F596E]"
                          }`}
                        >
                          {isJupiter ? (
                            <Crown className="w-2.5 h-2.5" />
                          ) : (
                            <BookMarked className="w-2.5 h-2.5" />
                          )}
                          {CATALOG_TYPE_LABELS[b.catalogType || "LIBRARY_SELECTION"]}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                            has3D
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-amber-50 text-amber-700"
                          }`}
                        >
                          <Box className="w-2.5 h-2.5" />
                          {has3D ? "3D Complet" : "Face simple"}
                        </span>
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
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-[#24212B]/35 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-[#A77CC3]/25 w-full max-w-4xl max-h-[92vh] overflow-y-auto p-6 sm:p-8 shadow-2xl">
            <div className="flex items-center justify-between mb-6">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#A77CC3]">
                  Fiche ouvrage &amp; Studio 3D
                </p>
                <h2 className="font-editorial text-2xl font-bold text-[#24212B]">
                  {editingId ? "Modifier le livre" : "Nouvel ouvrage"}
                </h2>
              </div>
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

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* ===============================================================
                  1. CATALOG TYPE SELECTOR (ÉDITIONS JUPITER vs LIBRAIRIE)
              =============================================================== */}
              <div className="space-y-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5F596E]">
                  Type de catalogue dans la boutique *
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      setForm((f) => ({
                        ...f,
                        catalogType: "JUPITER_EDITION",
                        publisher:
                          !editingId || !f.publisher
                            ? "Maison d'Édition Jupiter"
                            : f.publisher,
                      }))
                    }
                    className={`rounded-2xl p-4 text-left border-2 transition cursor-pointer flex items-start gap-3 ${
                      form.catalogType === "JUPITER_EDITION"
                        ? "border-[#A77CC3] bg-[#FAF6FE] shadow-xs"
                        : "border-[#A77CC3]/18 bg-white hover:border-[#A77CC3]/45"
                    }`}
                  >
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                        form.catalogType === "JUPITER_EDITION"
                          ? "jupiter-gradient-bg text-white"
                          : "bg-[#F5F0FC] text-[#8B61B0]"
                      }`}
                    >
                      <Crown className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-[#24212B]">
                        Éditions Jupiter
                      </p>
                      <p className="text-xs text-[#5F596E] mt-0.5">
                        Livre officiellement édité et publié par Maison
                        d&apos;Édition Jupiter.
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setForm((f) => ({
                        ...f,
                        catalogType: "LIBRARY_SELECTION",
                      }))
                    }
                    className={`rounded-2xl p-4 text-left border-2 transition cursor-pointer flex items-start gap-3 ${
                      form.catalogType === "LIBRARY_SELECTION"
                        ? "border-[#A77CC3] bg-[#FAF6FE] shadow-xs"
                        : "border-[#A77CC3]/18 bg-white hover:border-[#A77CC3]/45"
                    }`}
                  >
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                        form.catalogType === "LIBRARY_SELECTION"
                          ? "jupiter-gradient-bg text-white"
                          : "bg-[#F5F0FC] text-[#8B61B0]"
                      }`}
                    >
                      <BookMarked className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-[#24212B]">
                        Sélection Librairie
                      </p>
                      <p className="text-xs text-[#5F596E] mt-0.5">
                        Livre d&apos;un autre éditeur sélectionné et vendu dans
                        la boutique.
                      </p>
                    </div>
                  </button>
                </div>
              </div>

              {/* ===============================================================
                  2. STUDIO COUVERTURE 3D COMPLÈTE [DOS | TRANCHE | FACE]
              =============================================================== */}
              <div className="rounded-2xl bg-gradient-to-br from-[#FAF7FE] via-white to-[#FDF5FA] border border-[#A77CC3]/25 p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-[#A77CC3]" />
                    <h3 className="text-sm font-bold text-[#24212B]">
                      Couverture complète 3D — Modèle [Dos | Tranche | Face]
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPreviewFlipped((v) => !v)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-white border border-[#A77CC3]/30 px-3 py-1 text-[11px] font-semibold text-[#6D478E] hover:bg-[#F5F0FC] cursor-pointer"
                  >
                    <FlipHorizontal2 className="w-3.5 h-3.5" />
                    {previewFlipped ? "Voir la Face 3D" : "Retourner (Dos 3D)"}
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                  {/* Left: Live 3D Hardcover Preview */}
                  <div className="md:col-span-5 rounded-2xl jupiter-studio-stage border border-[#A77CC3]/18 py-6 px-4 flex flex-col items-center justify-center min-h-[270px]">
                    <Book3DPreview
                      title={form.title || "Nouvel ouvrage"}
                      authorName={form.authorName || "Auteur"}
                      coverImageUrl={
                        form.coverImageUrl || "/images/jupiter-monogram.png"
                      }
                      spineImageUrl={form.spineImageUrl || null}
                      backCoverImageUrl={form.backCoverImageUrl || null}
                      size="md"
                      flipped={previewFlipped}
                      interactiveHover={false}
                    />
                    <p className="text-[11px] font-medium text-[#625B70] mt-2 text-center">
                      {form.spineImageUrl && form.backCoverImageUrl
                        ? "Aperçu 3D complet (Face + Tranche + Dos)"
                        : "Importez une planche complète pour activer la tranche et le dos réels"}
                    </p>
                  </div>

                  {/* Right: Template Guide + One-Click Spread Upload */}
                  <div className="md:col-span-7 space-y-4">
                    {/* Visual template diagram */}
                    <div className="rounded-xl bg-white border border-dashed border-[#A77CC3]/40 p-3">
                      <p className="text-[11px] font-semibold text-[#5F596E] mb-2">
                        Format attendu (1 seule image horizontale) :
                      </p>
                      <div className="grid grid-cols-12 gap-1 h-14 text-[10px] font-bold text-center">
                        <div className="col-span-5 rounded-l-lg bg-[#F5F0FC] border border-[#A77CC3]/25 flex flex-col items-center justify-center text-[#6D478E]">
                          <span>4e de couv.</span>
                          <span className="text-[9px] font-normal opacity-75">
                            Dos / Résumé
                          </span>
                        </div>
                        <div className="col-span-2 bg-[#A77CC3]/25 border border-[#A77CC3]/40 flex items-center justify-center text-[#24212B]">
                          Tranche
                        </div>
                        <div className="col-span-5 rounded-r-lg bg-[#FDF0F7] border border-[#E6A6C8]/50 flex flex-col items-center justify-center text-[#6D478E]">
                          <span>1re de couv.</span>
                          <span className="text-[9px] font-normal opacity-75">
                            Face avant
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Spine width tuning slider */}
                    <div className="flex items-center justify-between gap-4 text-xs">
                      <label className="font-semibold text-[#5F596E]">
                        Largeur de la tranche :{" "}
                        <strong className="text-[#24212B]">
                          {spinePercent.toFixed(1)}%
                        </strong>
                      </label>
                      <input
                        type="range"
                        min={3}
                        max={12}
                        step={0.2}
                        value={spinePercent}
                        onChange={(e) =>
                          setSpinePercent(Number(e.target.value))
                        }
                        className="w-40 accent-[#A77CC3]"
                      />
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <label className="inline-flex items-center gap-2 rounded-full jupiter-gradient-bg px-5 py-2.5 text-xs font-semibold text-white shadow-sm hover:opacity-95 transition cursor-pointer">
                        <Upload className="w-4 h-4" />
                        {uploading
                          ? "Découpage 3D en cours..."
                          : "Importer la planche complète [Dos | Tranche | Face]"}
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp,image/avif"
                          className="hidden"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) void handleFileUpload(f, "cover-spread");
                          }}
                        />
                      </label>
                    </div>

                    {uploadSuccessMsg && (
                      <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2 text-xs font-semibold text-emerald-800 flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 shrink-0" />
                        {uploadSuccessMsg}
                      </div>
                    )}

                    {/* Individual face overrides */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2 border-t border-[#A77CC3]/15">
                      <div>
                        <label className="block text-[11px] font-semibold text-[#5F596E] mb-1">
                          Face avant *
                        </label>
                        <div className="flex items-center gap-1.5">
                          <input
                            type="text"
                            required
                            value={form.coverImageUrl}
                            onChange={(e) =>
                              setForm((f) => ({
                                ...f,
                                coverImageUrl: e.target.value,
                              }))
                            }
                            className="w-full rounded-lg bg-white border border-[#A77CC3]/25 px-2.5 py-1.5 text-[11px]"
                          />
                          <label
                            title="Importer uniquement la face avant"
                            className="p-1.5 rounded-lg bg-white border border-[#A77CC3]/25 text-[#A77CC3] hover:bg-[#F5F0FC] cursor-pointer shrink-0"
                          >
                            <Upload className="w-3.5 h-3.5" />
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
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-[#5F596E] mb-1">
                          Tranche (côté)
                        </label>
                        <div className="flex items-center gap-1.5">
                          <input
                            type="text"
                            value={form.spineImageUrl}
                            onChange={(e) =>
                              setForm((f) => ({
                                ...f,
                                spineImageUrl: e.target.value,
                              }))
                            }
                            placeholder="Auto via planche"
                            className="w-full rounded-lg bg-white border border-[#A77CC3]/25 px-2.5 py-1.5 text-[11px]"
                          />
                          <label
                            title="Importer uniquement la tranche"
                            className="p-1.5 rounded-lg bg-white border border-[#A77CC3]/25 text-[#A77CC3] hover:bg-[#F5F0FC] cursor-pointer shrink-0"
                          >
                            <Upload className="w-3.5 h-3.5" />
                            <input
                              type="file"
                              accept="image/jpeg,image/png,image/webp,image/avif"
                              className="hidden"
                              onChange={(e) => {
                                const f = e.target.files?.[0];
                                if (f) void handleFileUpload(f, "spine");
                              }}
                            />
                          </label>
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-[#5F596E] mb-1">
                          4e de couv. (dos)
                        </label>
                        <div className="flex items-center gap-1.5">
                          <input
                            type="text"
                            value={form.backCoverImageUrl}
                            onChange={(e) =>
                              setForm((f) => ({
                                ...f,
                                backCoverImageUrl: e.target.value,
                              }))
                            }
                            placeholder="Auto via planche"
                            className="w-full rounded-lg bg-white border border-[#A77CC3]/25 px-2.5 py-1.5 text-[11px]"
                          />
                          <label
                            title="Importer uniquement le dos"
                            className="p-1.5 rounded-lg bg-white border border-[#A77CC3]/25 text-[#A77CC3] hover:bg-[#F5F0FC] cursor-pointer shrink-0"
                          >
                            <Upload className="w-3.5 h-3.5" />
                            <input
                              type="file"
                              accept="image/jpeg,image/png,image/webp,image/avif"
                              className="hidden"
                              onChange={(e) => {
                                const f = e.target.files?.[0];
                                if (f) void handleFileUpload(f, "back");
                              }}
                            />
                          </label>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* ===============================================================
                  3. INFORMATIONS GÉNÉRALES DU LIVRE
              =============================================================== */}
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
                    onChange={(e) =>
                      setForm((f) => ({ ...f, slug: e.target.value }))
                    }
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
                      setForm((f) => ({
                        ...f,
                        promoPriceMinor: e.target.value,
                      }))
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
                        setForm((f) => ({
                          ...f,
                          manageStock: e.target.checked,
                        }))
                      }
                      className="rounded text-[#A77CC3]"
                    />
                    <span>Suivre un stock fixe</span>
                  </label>
                  <p className="text-[11px] text-[#5F596E] mt-1">
                    {form.manageStock
                      ? "Commandes limitées au stock saisi."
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
                    onChange={(e) =>
                      setForm((f) => ({ ...f, isbn: e.target.value }))
                    }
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
                    onChange={(e) =>
                      setForm((f) => ({ ...f, pages: e.target.value }))
                    }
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
                    setForm((f) => ({
                      ...f,
                      shortDescription: e.target.value,
                    }))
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

              {/* PDF Preview & SEO */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-[#5F596E]">
                    Aperçu PDF (facultatif)
                  </label>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="text"
                      value={form.previewPdfUrl}
                      onChange={(e) =>
                        setForm((f) => ({
                          ...f,
                          previewPdfUrl: e.target.value,
                        }))
                      }
                      placeholder="/uploads/custom/..."
                      className="w-full rounded-xl border border-[#A77CC3]/25 px-3 py-2 text-xs"
                    />
                    <label className="p-2 rounded-xl bg-[#FAF9FD] border border-[#A77CC3]/30 text-[#A77CC3] cursor-pointer shrink-0">
                      <Upload className="w-4 h-4" />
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
