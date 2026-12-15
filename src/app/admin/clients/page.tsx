"use client";

import React, { useEffect, useState, useCallback } from "react";
import { Search } from "lucide-react";
import { formatMGA } from "@/lib/constants";

interface CustomerRow {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone: string | null;
  createdAt: string;
  ordersCount: number;
  totalSpentMinor: number;
  orders: {
    id: string;
    orderNumber: string;
    totalMinor: number;
    orderStatus: string;
    createdAt: string;
  }[];
}

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState<CustomerRow[]>([]);
  const [q, setQ] = useState("");

  const load = useCallback(async () => {
    const res = await fetch(`/api/admin/customers?q=${encodeURIComponent(q)}`, {
      cache: "no-store",
    });
    if (res.ok) {
      const d = (await res.json()) as { customers: CustomerRow[] };
      setCustomers(d.customers);
    }
  }, [q]);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#A77CC3]">
          Base lecteurs
        </p>
        <h1 className="font-editorial text-3xl font-bold text-[#24212B]">
          Gestion des clients
        </h1>
      </div>

      <div className="relative max-w-md">
        <Search className="w-4 h-4 text-[#5F596E] absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Nom, email ou téléphone..."
          className="w-full rounded-full bg-white border border-[#A77CC3]/25 pl-10 pr-4 py-2 text-sm"
        />
      </div>

      <div className="rounded-2xl bg-white border border-[#A77CC3]/18 overflow-x-auto shadow-2xs">
        <table className="w-full text-sm text-left">
          <thead className="bg-[#FAF9FD] text-xs uppercase text-[#5F596E] border-b border-[#A77CC3]/15">
            <tr>
              <th className="px-4 py-3">Client</th>
              <th className="px-4 py-3">Téléphone</th>
              <th className="px-4 py-3">Inscription</th>
              <th className="px-4 py-3">Commandes</th>
              <th className="px-4 py-3">CA généré</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#A77CC3]/10">
            {customers.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-xs text-[#5F596E]">
                  Aucun client inscrit pour le moment.
                </td>
              </tr>
            ) : (
              customers.map((c) => (
                <tr key={c.id}>
                  <td className="px-4 py-3 text-xs">
                    <p className="font-bold text-[#24212B]">
                      {c.firstName} {c.lastName}
                    </p>
                    <p className="text-[#5F596E]">{c.email}</p>
                  </td>
                  <td className="px-4 py-3 text-xs text-[#5F596E]">
                    {c.phone || "-"}
                  </td>
                  <td className="px-4 py-3 text-xs text-[#5F596E]">
                    {new Date(c.createdAt).toLocaleDateString("fr-FR")}
                  </td>
                  <td className="px-4 py-3 text-xs font-semibold">
                    {c.ordersCount}
                  </td>
                  <td className="px-4 py-3 text-xs font-bold text-[#A77CC3]">
                    {formatMGA(c.totalSpentMinor)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
