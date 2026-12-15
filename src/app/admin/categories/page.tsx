"use client";

import React, { useEffect, useState } from "react";
import { Edit3, Plus, Trash2 } from "lucide-react";
import { slugify } from "@/lib/constants";

interface CategoryRow {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  imageUrl: string | null;
  displayOrder: number;
  isActive: boolean;
  _count: { books: number };
}

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<CategoryRow[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [displayOrder, setDisplayOrder] = useState("1");
  const [isActive, setIsActive] = useState(true);
  const [msg, setMsg] = useState("");

  const load = async () => {
    const res = await fetch("/api/admin/categories", { cache: "no-store" });
    if (res.ok) {
      const d = (await res.json()) as { categories: CategoryRow[] };
      setCategories(d.categories);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setName("");
    setSlug("");
    setDescription("");
    setDisplayOrder(String(categories.length + 1));
    setIsActive(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg("");
    const res = await fetch(
      editingId ? `/api/admin/categories/${editingId}` : "/api/admin/categories",
      {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          slug: slug || slugify(name),
          description: description || null,
          displayOrder: Number(displayOrder || 0),
          isActive,
        }),
      }
    );
    if (!res.ok) {
      setMsg("Erreur lors de l'enregistrement.");
      return;
    }
    resetForm();
    await load();
  };

  const handleEdit = (c: CategoryRow) => {
    setEditingId(c.id);
    setName(c.name);
    setSlug(c.slug);
    setDescription(c.description || "");
    setDisplayOrder(String(c.displayOrder));
    setIsActive(c.isActive);
  };

  const handleDelete = async (c: CategoryRow) => {
    if (!confirm(`Supprimer la collection « ${c.name} » ?`)) return;
    await fetch(`/api/admin/categories/${c.id}`, { method: "DELETE" });
    await load();
  };

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#A77CC3]">
          Organisation du catalogue
        </p>
        <h1 className="font-editorial text-3xl font-bold text-[#24212B]">
          Gestion des collections
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <form
          onSubmit={handleSave}
          className="lg:col-span-4 rounded-2xl bg-white border border-[#A77CC3]/18 p-6 space-y-4 shadow-2xs"
        >
          <h2 className="font-editorial text-lg font-bold text-[#24212B]">
            {editingId ? "Modifier la collection" : "Nouvelle collection"}
          </h2>
          {msg && <p className="text-xs text-rose-600">{msg}</p>}
          <div>
            <label className="block text-xs font-semibold text-[#5F596E] mb-1">
              Nom *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (!editingId) setSlug(slugify(e.target.value));
              }}
              className="w-full rounded-xl border border-[#A77CC3]/25 px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#5F596E] mb-1">
              Slug
            </label>
            <input
              type="text"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              className="w-full rounded-xl border border-[#A77CC3]/25 px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#5F596E] mb-1">
              Description
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-xl border border-[#A77CC3]/25 px-3.5 py-2 text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-3 items-center">
            <div>
              <label className="block text-xs font-semibold text-[#5F596E] mb-1">
                Ordre d&apos;affichage
              </label>
              <input
                type="number"
                min={0}
                value={displayOrder}
                onChange={(e) => setDisplayOrder(e.target.value)}
                className="w-full rounded-xl border border-[#A77CC3]/25 px-3.5 py-2 text-sm"
              />
            </div>
            <label className="inline-flex items-center gap-2 text-xs font-semibold mt-4 cursor-pointer">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="accent-[#A77CC3]"
              />
              Collection active
            </label>
          </div>
          <div className="flex gap-2">
            <button
              type="submit"
              className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-full jupiter-gradient-bg py-2.5 text-xs font-semibold text-white cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              {editingId ? "Mettre à jour" : "Créer"}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="rounded-full bg-[#F5F4F8] px-4 py-2.5 text-xs font-semibold cursor-pointer"
              >
                Annuler
              </button>
            )}
          </div>
        </form>

        <div className="lg:col-span-8 rounded-2xl bg-white border border-[#A77CC3]/18 overflow-x-auto shadow-2xs">
          <table className="w-full text-sm text-left">
            <thead className="bg-[#FAF9FD] text-xs uppercase text-[#5F596E] border-b border-[#A77CC3]/15">
              <tr>
                <th className="px-4 py-3">Ordre</th>
                <th className="px-4 py-3">Collection</th>
                <th className="px-4 py-3">Livres</th>
                <th className="px-4 py-3">Statut</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#A77CC3]/10">
              {categories.map((c) => (
                <tr key={c.id}>
                  <td className="px-4 py-3 text-xs font-bold">{c.displayOrder}</td>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-[#24212B]">{c.name}</p>
                    <p className="text-xs text-[#5F596E]">{c.slug}</p>
                  </td>
                  <td className="px-4 py-3 text-xs font-semibold">
                    {c._count.books}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        c.isActive
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-gray-100 text-[#5F596E]"
                      }`}
                    >
                      {c.isActive ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right space-x-1">
                    <button
                      type="button"
                      onClick={() => handleEdit(c)}
                      className="inline-flex items-center gap-1 rounded-lg bg-[#F5F4F8] px-2.5 py-1.5 text-xs font-semibold cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(c)}
                      className="inline-flex items-center rounded-lg bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-600 cursor-pointer"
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
    </div>
  );
}
