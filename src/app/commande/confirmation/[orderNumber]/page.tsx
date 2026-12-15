"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  CheckCircle2,
  Clock,
  Printer,
  ShoppingBag,
  XCircle,
} from "lucide-react";
import {
  formatMGA,
  ORDER_STATUS_LABELS,
  PAYMENT_STATUS_LABELS,
} from "@/lib/constants";
import { PaymentMethodLogo } from "@/components/payments/PaymentMethodLogo";

interface ConfirmedOrder {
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
    authorSnapshot: string;
    quantity: number;
    unitPriceMinor: number;
    lineTotalMinor: number;
  }[];
}

export default function ConfirmationCommandePage() {
  const { orderNumber } = useParams<{ orderNumber: string }>();
  const [order, setOrder] = useState<ConfirmedOrder | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch(`/api/orders/${encodeURIComponent(orderNumber)}`, {
          cache: "no-store",
        });
        if (!res.ok) {
          const data = (await res.json()) as { error?: string };
          setError(data.error || "Commande introuvable ou accès refusé.");
          return;
        }
        const data = (await res.json()) as { order: ConfirmedOrder };
        setOrder(data.order);
      } catch {
        setError("Erreur réseau.");
      } finally {
        setLoading(false);
      }
    })();
  }, [orderNumber]);

  if (loading) {
    return (
      <div className="py-24 text-center text-sm text-[#5F596E]">
        Vérification serveur de votre commande...
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center space-y-4">
        <XCircle className="w-12 h-12 text-rose-500 mx-auto" />
        <h1 className="font-editorial text-2xl font-bold text-[#24212B]">
          {error || "Commande introuvable"}
        </h1>
        <Link
          href="/boutique"
          className="inline-block rounded-full jupiter-gradient-bg px-6 py-2.5 text-sm font-semibold text-white"
        >
          Retour à la boutique
        </Link>
      </div>
    );
  }

  const isPaid = order.paymentStatus === "SUCCESS";

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 py-12">
      <div className="rounded-3xl bg-white border border-[#A77CC3]/20 p-6 sm:p-10 shadow-sm space-y-8">
        <div className="text-center space-y-3">
          {isPaid ? (
            <CheckCircle2 className="w-14 h-14 text-emerald-600 mx-auto" />
          ) : (
            <Clock className="w-14 h-14 text-amber-500 mx-auto" />
          )}
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#A77CC3]">
            Commande {order.orderNumber}
          </p>
          <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-[#24212B]">
            {isPaid
              ? "Merci ! Votre commande est confirmée"
              : "Commande enregistrée — En attente de confirmation serveur"}
          </h1>
          <p className="text-sm text-[#5F596E]">
            Statut commande :{" "}
            <strong>
              {ORDER_STATUS_LABELS[order.orderStatus] || order.orderStatus}
            </strong>{" "}
            | Paiement :{" "}
            <strong>
              {PAYMENT_STATUS_LABELS[order.paymentStatus] || order.paymentStatus}
            </strong>
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-2xl bg-[#FAF9FD] border border-[#A77CC3]/15 p-5 text-sm">
          <div>
            <p className="text-xs font-bold uppercase text-[#5F596E] mb-1">
              Client & Livraison
            </p>
            <p className="font-semibold text-[#24212B]">
              {order.customerFirstName} {order.customerLastName}
            </p>
            <p className="text-[#5F596E]">{order.customerEmail}</p>
            <p className="text-[#5F596E]">{order.customerPhone}</p>
            <p className="text-[#5F596E] mt-1">
              {order.shippingAddress}, {order.shippingCity} ({order.shippingRegion})
            </p>
          </div>
          <div>
            <p className="text-xs font-bold uppercase text-[#5F596E] mb-1">
              Règlement & Expédition
            </p>
            <p className="text-[#24212B] flex flex-wrap items-center gap-2">
              <span>Moyen :</span>
              <strong className="inline-flex items-center">
                <PaymentMethodLogo
                  method={order.paymentMethod}
                  size="sm"
                  showLabel
                />
              </strong>
            </p>
            <p className="text-[#24212B]">
              Mode : <strong>{order.deliveryMethodName}</strong>
            </p>
            <p className="text-[#5F596E] text-xs mt-2">
              Date : {new Date(order.createdAt).toLocaleString("fr-FR")}
            </p>
          </div>
        </div>

        <div className="border border-[#A77CC3]/15 rounded-2xl overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-[#FAF9FD] text-xs uppercase text-[#5F596E]">
              <tr>
                <th className="text-left px-4 py-3">Ouvrage</th>
                <th className="text-center px-3 py-3">Qté</th>
                <th className="text-right px-4 py-3">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#A77CC3]/10">
              {order.items.map((item) => (
                <tr key={item.id}>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-[#24212B]">
                      {item.titleSnapshot}
                    </p>
                    <p className="text-xs text-[#5F596E]">
                      {item.authorSnapshot}
                    </p>
                  </td>
                  <td className="px-3 py-3 text-center">{item.quantity}</td>
                  <td className="px-4 py-3 text-right font-semibold">
                    {formatMGA(item.lineTotalMinor)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="bg-[#FAF9FD] px-4 py-4 space-y-1.5 text-sm border-t border-[#A77CC3]/15">
            <div className="flex justify-between text-[#5F596E]">
              <span>Sous-total</span>
              <span>{formatMGA(order.subtotalMinor)}</span>
            </div>
            {order.discountMinor > 0 && (
              <div className="flex justify-between text-emerald-700">
                <span>Remise</span>
                <span>-{formatMGA(order.discountMinor)}</span>
              </div>
            )}
            <div className="flex justify-between text-[#5F596E]">
              <span>Livraison</span>
              <span>{formatMGA(order.shippingMinor)}</span>
            </div>
            <div className="flex justify-between text-lg font-bold text-[#24212B] pt-2 border-t border-[#A77CC3]/15">
              <span>Total</span>
              <span>{formatMGA(order.totalMinor)}</span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 no-print">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#F5F4F8] px-5 py-2.5 text-xs font-semibold text-[#24212B] cursor-pointer"
          >
            <Printer className="w-4 h-4" /> Imprimer le récapitulatif
          </button>
          <Link
            href="/boutique"
            className="inline-flex items-center gap-1.5 rounded-full jupiter-gradient-bg px-6 py-2.5 text-xs font-semibold text-white"
          >
            <ShoppingBag className="w-4 h-4" /> Continuer mes achats
          </Link>
        </div>
      </div>
    </div>
  );
}
