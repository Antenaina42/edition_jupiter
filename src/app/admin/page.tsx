"use client";

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  Clock,
  Package,
  TrendingUp,
  Truck,
  Users,
} from "lucide-react";
import { formatMGA } from "@/lib/constants";
import { PaymentMethodLogo } from "@/components/payments/PaymentMethodLogo";

interface DashboardResponse {
  kpis: {
    totalRevenue: number;
    periodRevenue: number;
    todaySales: number;
    monthSales: number;
    totalOrdersInPeriod: number;
    pendingOrders: number;
    paidOrders: number;
    shippedOrders: number;
    totalBooks: number;
    outOfStockBooks: number;
    newCustomers: number;
    demoUnpricedCount: number;
  };
  charts: {
    series: { date: string; revenue: number; orders: number }[];
    topBooks: {
      id: string;
      title: string;
      salesCount: number;
      priceMinor: number | null;
    }[];
    paymentBreakdown: { method: string; count: number; amount: number }[];
  };
  alerts: {
    lowStockBooks: {
      id: string;
      title: string;
      stockQty: number;
      reservedQty: number;
    }[];
  };
}

export default function AdminDashboardPage() {
  const [period, setPeriod] = useState("month");
  const [customStart, setCustomStart] = useState("");
  const [customEnd, setCustomEnd] = useState("");
  const [data, setData] = useState<DashboardResponse | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({ period });
    if (period === "custom" && customStart && customEnd) {
      params.set("start", customStart);
      params.set("end", customEnd);
    }
    try {
      const res = await fetch(`/api/admin/dashboard?${params.toString()}`, {
        cache: "no-store",
      });
      if (res.ok) {
        setData((await res.json()) as DashboardResponse);
      }
    } finally {
      setLoading(false);
    }
  }, [period, customStart, customEnd]);

  useEffect(() => {
    void load();
  }, [load]);

  const maxRev = Math.max(
    1,
    ...(data?.charts.series.map((s) => s.revenue) ?? [1])
  );
  const maxOrders = Math.max(
    1,
    ...(data?.charts.series.map((s) => s.orders) ?? [1])
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#A77CC3]">
            Statistiques & Pilotage
          </p>
          <h1 className="font-editorial text-3xl font-bold text-[#24212B]">
            Tableau de bord Jupiter
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: "today", label: "Aujourd'hui" },
            { id: "week", label: "Cette semaine" },
            { id: "month", label: "Ce mois" },
            { id: "year", label: "Cette année" },
            { id: "custom", label: "Personnalisée" },
          ].map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setPeriod(p.id)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                period === p.id
                  ? "jupiter-gradient-bg text-white"
                  : "bg-white border border-[#A77CC3]/20 text-[#5F596E] hover:text-[#24212B]"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {period === "custom" && (
        <div className="flex flex-wrap items-center gap-3 bg-white border border-[#A77CC3]/20 rounded-2xl p-4">
          <input
            type="date"
            value={customStart}
            onChange={(e) => setCustomStart(e.target.value)}
            className="rounded-lg border border-[#A77CC3]/25 px-3 py-1.5 text-xs"
          />
          <span className="text-xs text-[#5F596E]">au</span>
          <input
            type="date"
            value={customEnd}
            onChange={(e) => setCustomEnd(e.target.value)}
            className="rounded-lg border border-[#A77CC3]/25 px-3 py-1.5 text-xs"
          />
          <button
            type="button"
            onClick={load}
            className="rounded-full bg-[#24212B] text-white px-4 py-1.5 text-xs font-semibold cursor-pointer"
          >
            Appliquer
          </button>
        </div>
      )}

      {data && data.kpis.demoUnpricedCount > 0 && (
        <div className="rounded-2xl bg-gradient-to-r from-[#FAF9FD] to-[#F5ECFA] border border-[#A77CC3]/30 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3 text-sm text-[#24212B]">
            <AlertTriangle className="w-5 h-5 text-[#A77CC3] shrink-0" />
            <span>
              <strong>{data.kpis.demoUnpricedCount}</strong> ouvrages de démonstration issus de <code>Bannier.jpeg</code> attendent la saisie de leur tarif officiel et ISBN.
            </span>
          </div>
          <Link
            href="/admin/livres"
            className="rounded-full bg-white border border-[#A77CC3]/30 px-4 py-1.5 text-xs font-semibold text-[#A77CC3] shrink-0"
          >
            Compléter le catalogue
          </Link>
        </div>
      )}

      {loading || !data ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="h-28 rounded-2xl bg-white border border-[#A77CC3]/15 animate-pulse"
            />
          ))}
        </div>
      ) : (
        <>
          {/* KPI Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {[
              {
                label: "Chiffre d'affaires total",
                value: formatMGA(data.kpis.totalRevenue),
                icon: TrendingUp,
              },
              {
                label: "Ventes du jour",
                value: formatMGA(data.kpis.todaySales),
                icon: TrendingUp,
              },
              {
                label: "Ventes du mois",
                value: formatMGA(data.kpis.monthSales),
                icon: TrendingUp,
              },
              {
                label: "Commandes (période)",
                value: String(data.kpis.totalOrdersInPeriod),
                icon: Package,
              },
              {
                label: "En attente paiement",
                value: String(data.kpis.pendingOrders),
                icon: Clock,
              },
              {
                label: "Commandes payées",
                value: String(data.kpis.paidOrders),
                icon: CheckCircle2,
              },
              {
                label: "Commandes expédiées",
                value: String(data.kpis.shippedOrders),
                icon: Truck,
              },
              {
                label: "Nombre de livres",
                value: String(data.kpis.totalBooks),
                icon: BookOpen,
              },
              {
                label: "Livres en rupture",
                value: String(data.kpis.outOfStockBooks),
                icon: AlertTriangle,
              },
              {
                label: "Nouveaux clients",
                value: String(data.kpis.newCustomers),
                icon: Users,
              },
            ].map((kpi) => {
              const Icon = kpi.icon;
              return (
                <div
                  key={kpi.label}
                  className="rounded-2xl bg-white border border-[#A77CC3]/18 p-4 shadow-2xs flex flex-col justify-between"
                >
                  <div className="flex items-center justify-between text-[#5F596E]">
                    <span className="text-xs font-medium">{kpi.label}</span>
                    <Icon className="w-4 h-4 text-[#A77CC3]" />
                  </div>
                  <p className="font-editorial text-xl font-bold text-[#24212B] mt-3">
                    {kpi.value}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Revenue & Orders Bar Chart */}
            <div className="lg:col-span-7 rounded-2xl bg-white border border-[#A77CC3]/18 p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-editorial text-lg font-bold text-[#24212B]">
                  Évolution du chiffre d&apos;affaires & commandes
                </h2>
                <span className="text-xs font-semibold text-[#A77CC3]">
                  Période : {formatMGA(data.kpis.periodRevenue)}
                </span>
              </div>

              {data.charts.series.length === 0 ? (
                <div className="h-44 flex items-center justify-center text-xs text-[#5F596E] bg-[#FAF9FD] rounded-xl">
                  Aucune commande enregistrée sur cette période.
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="h-44 flex items-end gap-2 px-2 pt-4 pb-2 bg-[#FAF9FD] rounded-xl overflow-x-auto">
                    {data.charts.series.map((point) => {
                      const revPct = Math.max(8, Math.round((point.revenue / maxRev) * 100));
                      const ordPct = Math.max(8, Math.round((point.orders / maxOrders) * 100));
                      return (
                        <div
                          key={point.date}
                          className="flex flex-col items-center gap-1 min-w-[38px] flex-1"
                          title={`${point.date} : ${formatMGA(point.revenue)} (${point.orders} cmd)`}
                        >
                          <div className="w-full h-28 flex items-end justify-center gap-1">
                            <div
                              className="w-3 rounded-t jupiter-gradient-bg"
                              style={{ height: `${revPct}%` }}
                            />
                            <div
                              className="w-2 rounded-t bg-[#E6A6C8]"
                              style={{ height: `${ordPct}%` }}
                            />
                          </div>
                          <span className="text-[10px] text-[#5F596E]">
                            {point.date.slice(5)}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                  <div className="flex items-center gap-4 text-[11px] text-[#5F596E]">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-xs jupiter-gradient-bg" /> CA payé
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-xs bg-[#E6A6C8]" /> Commandes
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Payment Methods Breakdown */}
            <div className="lg:col-span-5 rounded-2xl bg-white border border-[#A77CC3]/18 p-6 space-y-4">
              <h2 className="font-editorial text-lg font-bold text-[#24212B]">
                Répartition des moyens de paiement
              </h2>
              {data.charts.paymentBreakdown.length === 0 ? (
                <div className="h-44 flex items-center justify-center text-xs text-[#5F596E] bg-[#FAF9FD] rounded-xl">
                  Aucune transaction enregistrée.
                </div>
              ) : (
                <div className="space-y-3">
                  {data.charts.paymentBreakdown.map((pm) => (
                    <div key={pm.method} className="space-y-1">
                      <div className="flex justify-between items-center text-xs font-medium">
                        <span className="text-[#24212B] inline-flex items-center gap-1.5">
                          <PaymentMethodLogo method={pm.method} size="xs" showLabel />
                          <span>({pm.count})</span>
                        </span>
                        <span className="font-bold text-[#A77CC3]">
                          {formatMGA(pm.amount)}
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-[#F5F4F8] overflow-hidden">
                        <div
                          className="h-full jupiter-gradient-bg rounded-full"
                          style={{
                            width: `${Math.min(
                              100,
                              Math.max(8, (pm.count / Math.max(1, data.kpis.totalOrdersInPeriod)) * 100)
                            )}%`,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Bottom Row: Top Books & Stock Alerts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="rounded-2xl bg-white border border-[#A77CC3]/18 p-6 space-y-4">
              <h2 className="font-editorial text-lg font-bold text-[#24212B]">
                Livres les plus vendus
              </h2>
              <div className="space-y-2.5">
                {data.charts.topBooks.map((b, idx) => (
                  <div
                    key={b.id}
                    className="flex items-center justify-between py-2 border-b border-[#A77CC3]/10 last:border-0 text-sm"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="w-6 h-6 rounded-full bg-[#F5F4F8] text-xs font-bold text-[#A77CC3] flex items-center justify-center shrink-0">
                        {idx + 1}
                      </span>
                      <span className="font-medium text-[#24212B] truncate">
                        {b.title}
                      </span>
                    </div>
                    <span className="text-xs font-bold text-[#5F596E] shrink-0">
                      {b.salesCount} vente{b.salesCount > 1 ? "s" : ""}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl bg-white border border-[#A77CC3]/18 p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-editorial text-lg font-bold text-[#24212B]">
                  Alertes de stock faible / rupture
                </h2>
                <Link
                  href="/admin/stocks"
                  className="text-xs font-semibold text-[#A77CC3] hover:underline"
                >
                  Gérer les stocks
                </Link>
              </div>
              {data.alerts.lowStockBooks.length === 0 ? (
                <p className="text-xs text-emerald-700">
                  Tous les ouvrages ont un stock confortable.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {data.alerts.lowStockBooks.map((b) => {
                    const avail = Math.max(0, b.stockQty - b.reservedQty);
                    return (
                      <div
                        key={b.id}
                        className="flex items-center justify-between py-2 border-b border-[#A77CC3]/10 last:border-0 text-sm"
                      >
                        <span className="font-medium text-[#24212B] truncate pr-4">
                          {b.title}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-bold shrink-0 ${
                            avail <= 0
                              ? "bg-rose-50 text-rose-700"
                              : "bg-amber-50 text-amber-700"
                          }`}
                        >
                          {avail <= 0 ? "Épuisé" : `${avail} restant(s)`}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
