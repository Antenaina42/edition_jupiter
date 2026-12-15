"use client";

import React, { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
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
  const [code, setCode] = useState("");
  const [description, setDescription] = useState("");
  const [discountType, setDiscountType] = useState<"PERCENTAGE" | "FIXED">("PERCENTAGE");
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

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg("");
    const res = await fetch("/api/admin/coupons", {
      method: "POST",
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
        isActive: true,
      }),
    });
    const d = (await res.json()) as { error?: string };
    if (!res.ok) {
      setMsg(d.error || "Erreur création.");
      return;
    }
    setCode("");
    setDescription("");
    setMaxUses("");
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
    await load();
  };

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#A77CC3]">
          Marketing & Remises
        </p>
        <h1 className="font-editorial text-3xl font-bold text-[#24212B]">
          Codes promotionnels
        </h1>
      </div>

      <form
        onSubmit={handleCreate}
        className="rounded-2xl bg-white border border-[#A77CC3]/18 p-6 space-y-4 shadow-2xs"
      >
        <h2 className="font-editorial text-lg font-bold text-[#24212B]">
          Créer un code promotionnel
        </h2>
        {msg && <p className="text-xs text-rose-600">{msg}</p>}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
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
          <Plus className="w-4 h-4" /> Créer le code promo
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
              <tr key={c.id}>
                <td className="px-4 py-3 font-bold text-xs text-[#24212B]">
                  {c.code}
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
                <td className="px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => handleDelete(c)}
                    className="inline-flex items-center rounded-lg bg-rose-50 px-2.5 py-1.5 text-xs text-rose-600 cursor-pointer"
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
