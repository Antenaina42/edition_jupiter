"use client";

import React, { useEffect, useState } from "react";
import { ArrowDownUp } from "lucide-react";

interface StockBook {
  id: string;
  title: string;
  isbn: string | null;
  manageStock?: boolean;
  stockQty: number;
  reservedQty: number;
  lowStockThreshold: number;
}

interface StockMovementRow {
  id: string;
  type: string;
  quantityDelta: number;
  previousQty: number;
  newQty: number;
  reason: string;
  createdAt: string;
  book: { title: string };
  createdBy: { firstName: string; lastName: string } | null;
}

export default function AdminStocksPage() {
  const [books, setBooks] = useState<StockBook[]>([]);
  const [movements, setMovements] = useState<StockMovementRow[]>([]);
  const [bookId, setBookId] = useState("");
  const [type, setType] = useState<"IN" | "OUT" | "ADJUSTMENT">("IN");
  const [quantity, setQuantity] = useState("5");
  const [reason, setReason] = useState("Réapprovisionnement imprimeur");
  const [msg, setMsg] = useState("");

  const load = async () => {
    const res = await fetch("/api/admin/stocks", { cache: "no-store" });
    if (res.ok) {
      const d = (await res.json()) as {
        books: StockBook[];
        movements: StockMovementRow[];
      };
      setBooks(d.books);
      setMovements(d.movements);
      if (!bookId && d.books[0]) setBookId(d.books[0].id);
    }
  };

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleAdjust = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg("");
    const res = await fetch("/api/admin/stocks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        bookId,
        type,
        quantity: Number(quantity),
        reason,
      }),
    });
    const d = (await res.json()) as { error?: string };
    if (!res.ok) {
      setMsg(d.error || "Erreur mouvement de stock.");
      return;
    }
    setMsg("Mouvement enregistré !");
    await load();
  };

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#A77CC3]">
          Inventaire & Réservations
        </p>
        <h1 className="font-editorial text-3xl font-bold text-[#24212B]">
          Gestion des stocks
        </h1>
      </div>

      <form
        onSubmit={handleAdjust}
        className="rounded-2xl bg-white border border-[#A77CC3]/18 p-6 space-y-4 shadow-2xs"
      >
        <h2 className="font-editorial text-lg font-bold text-[#24212B] flex items-center gap-2">
          <ArrowDownUp className="w-4 h-4 text-[#A77CC3]" /> Enregistrer un mouvement
        </h2>
        {msg && <p className="text-xs font-semibold text-[#A77CC3]">{msg}</p>}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <select
            value={bookId}
            onChange={(e) => setBookId(e.target.value)}
            className="rounded-xl border border-[#A77CC3]/25 px-3 py-2 text-xs"
          >
            {books.map((b) => (
              <option key={b.id} value={b.id}>
                {b.title} (
                {b.manageStock
                  ? `Dispo: ${b.stockQty - b.reservedQty}`
                  : "À la demande"}
                )
              </option>
            ))}
          </select>
          <select
            value={type}
            onChange={(e) => setType(e.target.value as "IN" | "OUT" | "ADJUSTMENT")}
            className="rounded-xl border border-[#A77CC3]/25 px-3 py-2 text-xs"
          >
            <option value="IN">Entrée (+)</option>
            <option value="OUT">Sortie (-)</option>
            <option value="ADJUSTMENT">Ajustement (+/-)</option>
          </select>
          <input
            type="number"
            required
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            placeholder="Quantité"
            className="rounded-xl border border-[#A77CC3]/25 px-3 py-2 text-xs"
          />
          <input
            type="text"
            required
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Motif"
            className="rounded-xl border border-[#A77CC3]/25 px-3 py-2 text-xs"
          />
        </div>
        <button
          type="submit"
          className="rounded-full jupiter-gradient-bg px-6 py-2 text-xs font-semibold text-white cursor-pointer"
        >
          Valider le mouvement
        </button>
      </form>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl bg-white border border-[#A77CC3]/18 overflow-x-auto">
          <div className="px-5 py-3.5 border-b border-[#A77CC3]/15 font-editorial font-bold text-base">
            État actuel des stocks
          </div>
          <table className="w-full text-xs text-left">
            <thead className="bg-[#FAF9FD] text-[#5F596E]">
              <tr>
                <th className="px-4 py-2.5">Livre</th>
                <th className="px-3 py-2.5">Physique</th>
                <th className="px-3 py-2.5">Réservé</th>
                <th className="px-3 py-2.5">Disponible</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#A77CC3]/10">
              {books.map((b) => {
                const avail = Math.max(0, b.stockQty - b.reservedQty);
                return (
                  <tr key={b.id}>
                    <td className="px-4 py-2.5 font-medium">{b.title}</td>
                    <td className="px-3 py-2.5">
                      {b.manageStock ? b.stockQty : "—"}
                    </td>
                    <td className="px-3 py-2.5">
                      {b.manageStock ? b.reservedQty : "—"}
                    </td>
                    <td className="px-3 py-2.5">
                      {!b.manageStock ? (
                        <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                          À la demande
                        </span>
                      ) : (
                        <span
                          className={`font-bold ${
                            avail <= 0
                              ? "text-rose-600"
                              : avail <= b.lowStockThreshold
                              ? "text-amber-600"
                              : "text-emerald-700"
                          }`}
                        >
                          {avail}
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="rounded-2xl bg-white border border-[#A77CC3]/18 overflow-x-auto">
          <div className="px-5 py-3.5 border-b border-[#A77CC3]/15 font-editorial font-bold text-base">
            Historique des mouvements
          </div>
          <div className="divide-y divide-[#A77CC3]/10 max-h-[500px] overflow-y-auto">
            {movements.map((m) => (
              <div key={m.id} className="px-4 py-3 text-xs space-y-1">
                <div className="flex justify-between font-semibold">
                  <span>{m.book.title}</span>
                  <span
                    className={
                      m.quantityDelta >= 0 ? "text-emerald-700" : "text-rose-600"
                    }
                  >
                    {m.quantityDelta >= 0 ? `+${m.quantityDelta}` : m.quantityDelta}{" "}
                    ({m.type})
                  </span>
                </div>
                <p className="text-[#5F596E]">
                  {m.reason} — Stock : {m.previousQty} → {m.newQty}
                </p>
                <p className="text-[10px] text-[#5F596E]/80">
                  {new Date(m.createdAt).toLocaleString("fr-FR")}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
