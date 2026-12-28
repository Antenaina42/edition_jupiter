"use client";

import React, { useEffect, useState, useCallback } from "react";
import { Eye, Printer, Search, Trash2, X } from "lucide-react";
import {
  formatMGA,
  ORDER_STATUS_LABELS,
  PAYMENT_STATUS_LABELS,
} from "@/lib/constants";
import { PaymentMethodLogo } from "@/components/payments/PaymentMethodLogo";

interface OrderAdminRow {
  id: string;
  orderNumber: string;
  customerFirstName: string;
  customerLastName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: string;
  shippingCity: string;
  shippingRegion: string;
  deliveryMethodName: string;
  subtotalMinor: number;
  discountMinor: number;
  shippingMinor: number;
  totalMinor: number;
  orderStatus: string;
  paymentStatus: string;
  paymentMethod: string;
  createdAt: string;
  items: {
    id: string;
    titleSnapshot: string;
    quantity: number;
    unitPriceMinor: number;
    lineTotalMinor: number;
  }[];
  shipments: {
    status: string;
    carrierName: string | null;
    trackingNumber: string | null;
    notes: string | null;
  }[];
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<OrderAdminRow[]>([]);
  const [statusFilter, setStatusFilter] = useState("");
  const [q, setQ] = useState("");
  const [selected, setSelected] = useState<OrderAdminRow | null>(null);
  const [nextOrderStatus, setNextOrderStatus] = useState("");
  const [carrierName, setCarrierName] = useState("");
  const [trackingNumber, setTrackingNumber] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [editAddress, setEditAddress] = useState("");
  const [editCity, setEditCity] = useState("");
  const [editRegion, setEditRegion] = useState("");
  const [updateMsg, setUpdateMsg] = useState("");

  const load = useCallback(async () => {
    const params = new URLSearchParams();
    if (statusFilter) params.set("status", statusFilter);
    if (q) params.set("q", q);
    const res = await fetch(`/api/admin/orders?${params.toString()}`, {
      cache: "no-store",
    });
    if (res.ok) {
      const d = (await res.json()) as { orders: OrderAdminRow[] };
      setOrders(d.orders);
    }
  }, [statusFilter, q]);

  useEffect(() => {
    void load();
  }, [load]);

  const openDetail = (o: OrderAdminRow) => {
    setSelected(o);
    setNextOrderStatus(o.orderStatus);
    setCarrierName(o.shipments[0]?.carrierName || "");
    setTrackingNumber(o.shipments[0]?.trackingNumber || "");
    setEditPhone(o.customerPhone);
    setEditAddress(o.shippingAddress);
    setEditCity(o.shippingCity);
    setEditRegion(o.shippingRegion);
    setUpdateMsg("");
  };

  const handleUpdateOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    setUpdateMsg("");
    const res = await fetch(`/api/admin/orders/${selected.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        orderStatus: nextOrderStatus,
        carrierName,
        trackingNumber,
        customerPhone: editPhone,
        shippingAddress: editAddress,
        shippingCity: editCity,
        shippingRegion: editRegion,
      }),
    });
    const d = (await res.json()) as { error?: string };
    if (!res.ok) {
      setUpdateMsg(d.error || "Erreur mise à jour.");
      return;
    }
    setUpdateMsg("Commande mise à jour !");
    await load();
    setSelected(null);
  };

  const handleDeleteOrder = async (o: OrderAdminRow) => {
    if (!confirm(`Supprimer définitivement la commande ${o.orderNumber} ?`)) {
      return;
    }
    const res = await fetch(`/api/admin/orders/${o.id}`, {
      method: "DELETE",
    });
    const d = (await res.json()) as { error?: string };
    if (!res.ok) {
      alert(d.error || "Impossible de supprimer cette commande.");
      return;
    }
    if (selected?.id === o.id) setSelected(null);
    await load();
  };

  return (
    <div className="space-y-6">
      <div className="no-print space-y-6">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#A77CC3]">
            Suivi commercial
          </p>
          <h1 className="font-editorial text-3xl font-bold text-[#24212B]">
            Gestion des commandes
          </h1>
        </div>

        <div className="flex flex-wrap gap-3">
          <div className="relative flex-1 min-w-[220px] max-w-sm">
            <Search className="w-4 h-4 text-[#5F596E] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="N° commande, client ou email..."
              className="w-full rounded-full bg-white border border-[#A77CC3]/25 pl-10 pr-4 py-2 text-sm"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-full bg-white border border-[#A77CC3]/25 px-4 py-2 text-sm"
          >
            <option value="">Tous les statuts</option>
            {Object.entries(ORDER_STATUS_LABELS).map(([k, label]) => (
              <option key={k} value={k}>
                {label}
              </option>
            ))}
          </select>
        </div>

        <div className="rounded-2xl bg-white border border-[#A77CC3]/18 overflow-x-auto shadow-2xs">
          <table className="w-full text-sm text-left">
            <thead className="bg-[#FAF9FD] text-xs uppercase text-[#5F596E] border-b border-[#A77CC3]/15">
              <tr>
                <th className="px-4 py-3">N° Commande</th>
                <th className="px-4 py-3">Client</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Articles</th>
                <th className="px-4 py-3">Montant</th>
                <th className="px-4 py-3">Paiement</th>
                <th className="px-4 py-3">Livraison / Statut</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#A77CC3]/10">
              {orders.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-8 text-center text-xs text-[#5F596E]">
                    Aucune commande trouvée.
                  </td>
                </tr>
              ) : (
                orders.map((o) => (
                  <tr key={o.id} className="hover:bg-[#FAF9FD]/60">
                    <td className="px-4 py-3 font-bold text-xs text-[#24212B]">
                      {o.orderNumber}
                    </td>
                    <td className="px-4 py-3 text-xs">
                      <p className="font-semibold text-[#24212B]">
                        {o.customerFirstName} {o.customerLastName}
                      </p>
                      <p className="text-[#5F596E]">{o.customerEmail}</p>
                    </td>
                    <td className="px-4 py-3 text-xs text-[#5F596E]">
                      {new Date(o.createdAt).toLocaleDateString("fr-FR")}
                    </td>
                    <td className="px-4 py-3 text-xs">
                      {o.items.reduce((acc, i) => acc + i.quantity, 0)} art.
                    </td>
                    <td className="px-4 py-3 text-xs font-bold">
                      {formatMGA(o.totalMinor)}
                    </td>
                    <td className="px-4 py-3 text-xs">
                      <span className="block font-medium">
                        <PaymentMethodLogo
                          method={o.paymentMethod}
                          size="xs"
                          showLabel
                        />
                      </span>
                      <span
                        className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold mt-0.5 ${
                          o.paymentStatus === "SUCCESS"
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-amber-50 text-amber-700"
                        }`}
                      >
                        {PAYMENT_STATUS_LABELS[o.paymentStatus] || o.paymentStatus}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs">
                      <span className="rounded-full bg-[#F5F4F8] px-2.5 py-1 font-semibold text-[#24212B]">
                        {ORDER_STATUS_LABELS[o.orderStatus] || o.orderStatus}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right space-x-1 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => openDetail(o)}
                        className="inline-flex items-center gap-1 rounded-lg bg-[#F5F4F8] px-3 py-1.5 text-xs font-semibold hover:bg-[#EAE5F5] cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" /> Gérer
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteOrder(o)}
                        title="Supprimer"
                        className="inline-flex items-center rounded-lg bg-rose-50 px-2.5 py-1.5 text-xs text-rose-600 hover:bg-rose-100 cursor-pointer"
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
      </div>

      {/* Order Detail & Printable Invoice Modal */}
      {selected && (
        <div className="fixed inset-0 z-50 bg-[#24212B]/35 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-[#A77CC3]/25 w-full max-w-3xl max-h-[90vh] overflow-y-auto p-6 sm:p-8 shadow-2xl space-y-6">
            <div className="flex items-center justify-between no-print">
              <h2 className="font-editorial text-2xl font-bold text-[#24212B]">
                Commande {selected.orderNumber}
              </h2>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#F5F4F8] px-4 py-2 text-xs font-semibold cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" /> Facture / Bon
                </button>
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="p-2 rounded-full hover:bg-[#F5F4F8] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Printable Invoice Header */}
            <div className="border border-[#A77CC3]/15 rounded-2xl p-5 bg-[#FAF9FD] space-y-3 text-xs">
              <div className="flex justify-between">
                <div>
                  <p className="font-editorial text-lg font-bold text-[#24212B]">
                    Maison d&apos;Édition Jupiter
                  </p>
                  <p className="text-[#5F596E]">
                    Lot VB II 1032, Malaza Tanjombato, Madagascar
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-[#24212B]">
                    FACTURE / BON DE COMMANDE
                  </p>
                  <p>N° {selected.orderNumber}</p>
                  <p>{new Date(selected.createdAt).toLocaleString("fr-FR")}</p>
                </div>
              </div>
              <div className="pt-3 border-t border-[#A77CC3]/15 grid grid-cols-2 gap-4">
                <div>
                  <p className="font-bold text-[#24212B]">Client :</p>
                  <p>
                    {selected.customerFirstName} {selected.customerLastName}
                  </p>
                  <p>{selected.customerEmail}</p>
                  <p>{selected.customerPhone}</p>
                </div>
                <div>
                  <p className="font-bold text-[#24212B]">Livraison :</p>
                  <p>{selected.deliveryMethodName}</p>
                  <p>
                    {selected.shippingAddress}, {selected.shippingCity}
                  </p>
                </div>
              </div>
            </div>

            <table className="w-full text-xs border border-[#A77CC3]/15 rounded-xl overflow-hidden">
              <thead className="bg-[#FAF9FD]">
                <tr>
                  <th className="text-left px-3 py-2">Ouvrage</th>
                  <th className="text-center px-3 py-2">Qté</th>
                  <th className="text-right px-3 py-2">PU</th>
                  <th className="text-right px-3 py-2">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#A77CC3]/10">
                {selected.items.map((item) => (
                  <tr key={item.id}>
                    <td className="px-3 py-2 font-medium">{item.titleSnapshot}</td>
                    <td className="px-3 py-2 text-center">{item.quantity}</td>
                    <td className="px-3 py-2 text-right">
                      {formatMGA(item.unitPriceMinor)}
                    </td>
                    <td className="px-3 py-2 text-right font-bold">
                      {formatMGA(item.lineTotalMinor)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="text-right text-sm space-y-1">
              <p>Sous-total : {formatMGA(selected.subtotalMinor)}</p>
              {selected.discountMinor > 0 && (
                <p className="text-emerald-700">
                  Remise : -{formatMGA(selected.discountMinor)}
                </p>
              )}
              <p>Livraison : {formatMGA(selected.shippingMinor)}</p>
              <p className="text-lg font-bold text-[#24212B]">
                Total TTC : {formatMGA(selected.totalMinor)}
              </p>
            </div>

            {/* Status & Tracking Update Form */}
            <form
              onSubmit={handleUpdateOrder}
              className="rounded-2xl bg-[#FAF9FD] border border-[#A77CC3]/20 p-4 space-y-3 no-print"
            >
              <h3 className="text-sm font-bold text-[#24212B]">
                Mettre à jour la commande & l&apos;expédition
              </h3>
              {updateMsg && (
                <p className="text-xs font-semibold text-rose-600">{updateMsg}</p>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <select
                  value={nextOrderStatus}
                  onChange={(e) => setNextOrderStatus(e.target.value)}
                  className="rounded-xl bg-white border border-[#A77CC3]/25 px-3 py-2 text-xs"
                >
                  {Object.entries(ORDER_STATUS_LABELS).map(([k, label]) => (
                    <option key={k} value={k}>
                      {label}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  placeholder="Transporteur (ex: Coursier Jupiter)"
                  value={carrierName}
                  onChange={(e) => setCarrierName(e.target.value)}
                  className="rounded-xl bg-white border border-[#A77CC3]/25 px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  placeholder="N° de suivi"
                  value={trackingNumber}
                  onChange={(e) => setTrackingNumber(e.target.value)}
                  className="rounded-xl bg-white border border-[#A77CC3]/25 px-3 py-2 text-xs"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <input
                  type="text"
                  placeholder="Téléphone client"
                  value={editPhone}
                  onChange={(e) => setEditPhone(e.target.value)}
                  className="rounded-xl bg-white border border-[#A77CC3]/25 px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  placeholder="Adresse de livraison"
                  value={editAddress}
                  onChange={(e) => setEditAddress(e.target.value)}
                  className="rounded-xl bg-white border border-[#A77CC3]/25 px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  placeholder="Ville"
                  value={editCity}
                  onChange={(e) => setEditCity(e.target.value)}
                  className="rounded-xl bg-white border border-[#A77CC3]/25 px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  placeholder="Région"
                  value={editRegion}
                  onChange={(e) => setEditRegion(e.target.value)}
                  className="rounded-xl bg-white border border-[#A77CC3]/25 px-3 py-2 text-xs"
                />
              </div>
              <div className="flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => handleDeleteOrder(selected)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 border border-rose-200 px-4 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-100 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Supprimer
                </button>
                <button
                  type="submit"
                  className="rounded-full jupiter-gradient-bg px-5 py-2 text-xs font-semibold text-white cursor-pointer"
                >
                  Enregistrer la mise à jour
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
