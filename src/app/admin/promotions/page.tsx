"use client";

import React, { useEffect, useState } from "react";
import { Edit3, Plus, Trash2, X } from "lucide-react";
import { formatMGA } from "@/lib/constants";

interface CouponRow {
  id: string;
  code: string;
  description: string | null;
  discountType: "PERCENTAGE" | "FIXED";
  discountValue: number;
  minOrderMinor: number;
  maxUses: number | null;
  usedCount: number;
  startsAt: string | null;
  endsAt: string | null;
  isActive: boolean;
}

export default function AdminPromotionsPage() {
  const [coupons, setCoupons] = useState<CouponRow[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [description, setDescription] = useState("");
  const [discountType, setDiscountType] = useState<"PERCENTAGE" | "FIXED">(
    "PERCENTAGE"
  );
  const [discountValue, setDiscountValue] = useState("10");
  const [minOrderMinor, setMinOrderMinor] = useState("0");
  const [maxUses, setMaxUses] = useState("");
  const [startsAt, setStartsAt] = useState("");
  const [endsAt, setEndsAt] = useState("");
  const [msg, setMsg] = useState("");

  const load = async () => {
    const res = await fetch("/api/admin/coupons", { cache: "no-store" });
    if (res.ok) {
      const d = (await res.json()) as { coupons: CouponRow[] };
      setCoupons(d.coupons);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setCode("");
    setDescription("");
    setDiscountType("PERCENTAGE");
    setDiscountValue("10");
    setMinOrderMinor("0");
    setMaxUses("");
    setStartsAt("");
    setEndsAt("");
    setMsg("");
  };

  const handleEdit = (c: CouponRow) => {
    setEditingId(c.id);
    setCode(c.code);
    setDescription(c.description || "");
    setDiscountType(c.discountType);
    setDiscountValue(String(c.discountValue));
    setMinOrderMinor(String(c.minOrderMinor));
    setMaxUses(c.maxUses !== null ? String(c.maxUses) : "");
    setStartsAt(c.startsAt ? c.startsAt.slice(0, 10) : "");
    setEndsAt(c.endsAt ? c.endsAt.slice(0, 10) : "");
    setMsg("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg("");
    const res = await fetch(
      editingId ? `/api/admin/coupons/${editingId}` : "/api/admin/coupons",
      {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code,
          description: description || null,
          discountType,
          discountValue: Number(discountValue),
          minOrderMinor: Number(minOrderMinor || 0),
          maxUses: maxUses ? Number(maxUses) : null,
          startsAt: startsAt || null,
          endsAt: endsAt || null,
          ...(editingId ? {} : { isActive: true }),
        }),
      }
    );
    const d = (await res.json()) as { error?: string };
    if (!res.ok) {
      setMsg(d.error || "Erreur enregistrement.");
      return;
    }
    resetForm();
    await load();
  };

  const toggleActive = async (c: CouponRow) => {
    await fetch(`/api/admin/coupons/${c.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !c.isActive }),
    });
    await load();
  };

  const handleDelete = async (c: CouponRow) => {
    if (!confirm(`Supprimer le code ${c.code} ?`)) return;
    await fetch(`/api/admin/coupons/${c.id}`, { method: "DELETE" });
    if (editingId === c.id) resetForm();
    await load();
  };

  return (
    <div className="space-y-8 w-full">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#A77CC3]">
          Marketing &amp; Remises
        </p>
        <h1 className="font-editorial text-3xl font-bold text-[#24212B]">
          Codes promotionnels
        </h1>
      </div>

      <form
        onSubmit={handleSave}
        className="rounded-2xl bg-white border border-[#A77CC3]/18 p-6 space-y-4 shadow-2xs"
      >
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-editorial text-lg font-bold text-[#24212B]">
            {editingId
              ? "Modifier le code promotionnel"
              : "Créer un code promotionnel"}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex items-center gap-1 rounded-full bg-[#F5F4F8] px-3.5 py-1.5 text-xs font-semibold cursor-pointer"
            >
              <X className="w-3.5 h-3.5" /> Annuler
            </button>
          )}
        </div>
        {msg && <p className="text-xs text-rose-600">{msg}</p>}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <input
            type="text"
            required
            placeholder="Code (ex : JUPITER10)"
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            className="rounded-xl border border-[#A77CC3]/25 px-3.5 py-2 text-sm"
          />
          <select
            value={discountType}
            onChange={(e) =>
              setDiscountType(e.target.value as "PERCENTAGE" | "FIXED")
            }
            className="rounded-xl border border-[#A77CC3]/25 px-3.5 py-2 text-sm"
          >
            <option value="PERCENTAGE">Pourcentage (%)</option>
            <option value="FIXED">Montant fixe (MGA)</option>
          </select>
          <input
            type="number"
            min={1}
            required
            placeholder="Valeur remise"
            value={discountValue}
            onChange={(e) => setDiscountValue(e.target.value)}
            className="rounded-xl border border-[#A77CC3]/25 px-3.5 py-2 text-sm"
          />
          <input
            type="number"
            min={0}
            placeholder="Commande minimum (Ar)"
            value={minOrderMinor}
            onChange={(e) => setMinOrderMinor(e.target.value)}
            className="rounded-xl border border-[#A77CC3]/25 px-3.5 py-2 text-sm"
          />
          <input
            type="number"
            min={1}
            placeholder="Utilisations max (optionnel)"
            value={maxUses}
            onChange={(e) => setMaxUses(e.target.value)}
            className="rounded-xl border border-[#A77CC3]/25 px-3.5 py-2 text-sm"
          />
          <input
            type="text"
            placeholder="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="rounded-xl border border-[#A77CC3]/25 px-3.5 py-2 text-sm"
          />
          <div>
            <label className="block text-[11px] text-[#5F596E] mb-1">
              Date de début
            </label>
            <input
              type="date"
              value={startsAt}
              onChange={(e) => setStartsAt(e.target.value)}
              className="w-full rounded-xl border border-[#A77CC3]/25 px-3.5 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-[11px] text-[#5F596E] mb-1">
              Date de fin
            </label>
            <input
              type="date"
              value={endsAt}
              onChange={(e) => setEndsAt(e.target.value)}
              className="w-full rounded-xl border border-[#A77CC3]/25 px-3.5 py-2 text-xs"
            />
          </div>
        </div>
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 rounded-full jupiter-gradient-bg px-6 py-2.5 text-xs font-semibold text-white cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          {editingId ? "Mettre à jour le code promo" : "Créer le code promo"}
        </button>
      </form>

      <div className="rounded-2xl bg-white border border-[#A77CC3]/18 overflow-x-auto shadow-2xs">
        <table className="w-full text-sm text-left">
          <thead className="bg-[#FAF9FD] text-xs uppercase text-[#5F596E] border-b border-[#A77CC3]/15">
            <tr>
              <th className="px-4 py-3">Code</th>
              <th className="px-4 py-3">Remise</th>
              <th className="px-4 py-3">Min. commande</th>
              <th className="px-4 py-3">Utilisations</th>
              <th className="px-4 py-3">Statut</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#A77CC3]/10">
            {coupons.map((c) => (
              <tr key={c.id} className="hover:bg-[#FAF9FD]/60">
                <td className="px-4 py-3 text-xs">
                  <p className="font-bold text-[#24212B]">{c.code}</p>
                  {c.description && (
                    <p className="text-[#5F596E]">{c.description}</p>
                  )}
                </td>
                <td className="px-4 py-3 text-xs font-semibold text-[#A77CC3]">
                  {c.discountType === "PERCENTAGE"
                    ? `${c.discountValue}%`
                    : formatMGA(c.discountValue)}
                </td>
                <td className="px-4 py-3 text-xs">
                  {formatMGA(c.minOrderMinor)}
                </td>
                <td className="px-4 py-3 text-xs">
                  {c.usedCount} / {c.maxUses ?? "∞"}
                </td>
                <td className="px-4 py-3">
                  <button
                    type="button"
                    onClick={() => toggleActive(c)}
                    className={`rounded-full px-3 py-1 text-[11px] font-semibold cursor-pointer ${
                      c.isActive
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-gray-100 text-[#5F596E]"
                    }`}
                  >
                    {c.isActive ? "Actif" : "Inactif"}
                  </button>
                </td>
                <td className="px-4 py-3 text-right space-x-1 whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => handleEdit(c)}
                    title="Modifier"
                    className="inline-flex items-center rounded-lg bg-[#F5F4F8] px-2.5 py-1.5 text-xs text-[#24212B] hover:bg-[#EAE5F5] cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(c)}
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
  );
}
