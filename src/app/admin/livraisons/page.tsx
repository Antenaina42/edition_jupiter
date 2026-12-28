"use client";

import React, { useEffect, useState } from "react";
import { Edit3, Plus, Trash2, X } from "lucide-react";
import { formatMGA } from "@/lib/constants";

interface ZoneRow {
  id: string;
  name: string;
  zoneType: "ANTANANARIVO" | "PERIPHERY" | "PROVINCE" | "PICKUP" | "OTHER";
  city: string | null;
  feeMinor: number;
  estimatedDelay: string;
  description: string | null;
  isActive: boolean;
}

export default function AdminLivraisonsPage() {
  const [zones, setZones] = useState<ZoneRow[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [zoneType, setZoneType] = useState<ZoneRow["zoneType"]>("ANTANANARIVO");
  const [city, setCity] = useState("");
  const [feeMinor, setFeeMinor] = useState("5000");
  const [estimatedDelay, setEstimatedDelay] = useState("24h à 48h");
  const [description, setDescription] = useState("");
  const [msg, setMsg] = useState("");

  const load = async () => {
    const res = await fetch("/api/admin/delivery-zones", { cache: "no-store" });
    if (res.ok) {
      const d = (await res.json()) as { zones: ZoneRow[] };
      setZones(d.zones);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setName("");
    setZoneType("ANTANANARIVO");
    setCity("");
    setFeeMinor("5000");
    setEstimatedDelay("24h à 48h");
    setDescription("");
    setMsg("");
  };

  const handleEdit = (z: ZoneRow) => {
    setEditingId(z.id);
    setName(z.name);
    setZoneType(z.zoneType);
    setCity(z.city || "");
    setFeeMinor(String(z.feeMinor));
    setEstimatedDelay(z.estimatedDelay);
    setDescription(z.description || "");
    setMsg("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg("");
    const res = await fetch(
      editingId
        ? `/api/admin/delivery-zones/${editingId}`
        : "/api/admin/delivery-zones",
      {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          zoneType,
          city: city || null,
          feeMinor: Number(feeMinor || 0),
          estimatedDelay,
          description: description || null,
          ...(editingId ? {} : { isActive: true, sortOrder: zones.length + 1 }),
        }),
      }
    );
    if (!res.ok) {
      setMsg("Erreur lors de l'enregistrement de la zone.");
      return;
    }
    resetForm();
    await load();
  };

  const toggleZone = async (z: ZoneRow) => {
    await fetch(`/api/admin/delivery-zones/${z.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !z.isActive }),
    });
    await load();
  };

  const deleteZone = async (z: ZoneRow) => {
    if (!confirm(`Supprimer le mode « ${z.name} » ?`)) return;
    await fetch(`/api/admin/delivery-zones/${z.id}`, { method: "DELETE" });
    if (editingId === z.id) resetForm();
    await load();
  };

  return (
    <div className="space-y-8 w-full">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#A77CC3]">
          Expéditions &amp; Tarifs
        </p>
        <h1 className="font-editorial text-3xl font-bold text-[#24212B]">
          Gestion des livraisons
        </h1>
      </div>

      <form
        onSubmit={handleSave}
        className="rounded-2xl bg-white border border-[#A77CC3]/18 p-6 space-y-4 shadow-2xs"
      >
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-editorial text-lg font-bold text-[#24212B]">
            {editingId
              ? "Modifier la zone / option de livraison"
              : "Ajouter une zone / option de livraison"}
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
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <input
            type="text"
            required
            placeholder="Nom (ex : Antananarivo Express)"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="rounded-xl border border-[#A77CC3]/25 px-3.5 py-2 text-sm"
          />
          <select
            value={zoneType}
            onChange={(e) => setZoneType(e.target.value as ZoneRow["zoneType"])}
            className="rounded-xl border border-[#A77CC3]/25 px-3.5 py-2 text-sm"
          >
            <option value="ANTANANARIVO">Antananarivo</option>
            <option value="PERIPHERY">Périphérie</option>
            <option value="PROVINCE">Provinces</option>
            <option value="PICKUP">Retrait en boutique</option>
            <option value="OTHER">Autre</option>
          </select>
          <input
            type="text"
            placeholder="Ville / Périmètre"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="rounded-xl border border-[#A77CC3]/25 px-3.5 py-2 text-sm"
          />
          <input
            type="number"
            min={0}
            required
            placeholder="Tarif (Ar)"
            value={feeMinor}
            onChange={(e) => setFeeMinor(e.target.value)}
            className="rounded-xl border border-[#A77CC3]/25 px-3.5 py-2 text-sm"
          />
          <input
            type="text"
            required
            placeholder="Délai estimé"
            value={estimatedDelay}
            onChange={(e) => setEstimatedDelay(e.target.value)}
            className="rounded-xl border border-[#A77CC3]/25 px-3.5 py-2 text-sm"
          />
          <input
            type="text"
            placeholder="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="rounded-xl border border-[#A77CC3]/25 px-3.5 py-2 text-sm"
          />
        </div>
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 rounded-full jupiter-gradient-bg px-6 py-2.5 text-xs font-semibold text-white cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          {editingId ? "Mettre à jour" : "Ajouter"}
        </button>
      </form>

      <div className="rounded-2xl bg-white border border-[#A77CC3]/18 overflow-x-auto shadow-2xs">
        <table className="w-full text-sm text-left">
          <thead className="bg-[#FAF9FD] text-xs uppercase text-[#5F596E] border-b border-[#A77CC3]/15">
            <tr>
              <th className="px-4 py-3">Mode / Zone</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Tarif</th>
              <th className="px-4 py-3">Délai</th>
              <th className="px-4 py-3">Statut</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#A77CC3]/10">
            {zones.map((z) => (
              <tr key={z.id} className="hover:bg-[#FAF9FD]/60">
                <td className="px-4 py-3 text-xs">
                  <p className="font-bold text-[#24212B]">{z.name}</p>
                  <p className="text-[#5F596E]">
                    {z.description || z.city || "-"}
                  </p>
                </td>
                <td className="px-4 py-3 text-xs">{z.zoneType}</td>
                <td className="px-4 py-3 text-xs font-bold">
                  {z.feeMinor === 0 ? "Gratuit" : formatMGA(z.feeMinor)}
                </td>
                <td className="px-4 py-3 text-xs">{z.estimatedDelay}</td>
                <td className="px-4 py-3">
                  <button
                    type="button"
                    onClick={() => toggleZone(z)}
                    className={`rounded-full px-3 py-1 text-[11px] font-semibold cursor-pointer ${
                      z.isActive
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-gray-100 text-[#5F596E]"
                    }`}
                  >
                    {z.isActive ? "Active" : "Inactive"}
                  </button>
                </td>
                <td className="px-4 py-3 text-right space-x-1 whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => handleEdit(z)}
                    title="Modifier"
                    className="inline-flex items-center rounded-lg bg-[#F5F4F8] px-2.5 py-1.5 text-xs text-[#24212B] hover:bg-[#EAE5F5] cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteZone(z)}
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
