"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Loader2, RefreshCw, ShieldCheck, Smartphone } from "lucide-react";
import { formatMGA } from "@/lib/constants";
import { PaymentMethodLogo } from "@/components/payments/PaymentMethodLogo";

interface OrderPollData {
  orderNumber: string;
  orderStatus: string;
  paymentStatus: string;
  paymentMethod: string;
  totalMinor: number;
  customerEmail: string;
}

export default function PaiementAttentePage() {
  const { orderNumber } = useParams<{ orderNumber: string }>();
  const router = useRouter();
  const [order, setOrder] = useState<OrderPollData | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const checkStatus = async () => {
      try {
        const res = await fetch(`/api/orders/${encodeURIComponent(orderNumber)}`, {
          cache: "no-store",
        });
        if (!res.ok) {
          if (active) setError("Impossible de vérifier cette commande.");
          return;
        }
        const data = (await res.json()) as { order: OrderPollData };
        if (!active) return;
        setOrder(data.order);

        if (data.order.paymentStatus === "SUCCESS") {
          router.replace(`/commande/confirmation/${orderNumber}`);
        } else if (
          data.order.paymentStatus === "FAILED" ||
          data.order.paymentStatus === "CANCELLED"
        ) {
          router.replace(`/commande/paiement-echec/${orderNumber}`);
        }
      } catch {
        // retry silently on transient error
      }
    };

    void checkStatus();
    const timer = setInterval(checkStatus, 4000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [orderNumber, router]);

  return (
    <div className="mx-auto max-w-2xl px-4 py-18 text-center">
      <div className="rounded-3xl bg-[#FAF9FD] border border-[#A77CC3]/25 p-8 sm:p-12 shadow-sm space-y-6">
        <div className="w-16 h-16 rounded-full bg-white border border-[#A77CC3]/25 flex items-center justify-center mx-auto shadow-xs">
          <Smartphone className="w-8 h-8 text-[#A77CC3] animate-pulse" />
        </div>

        <div className="space-y-2">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#A77CC3]">
            Validation en cours
          </p>
          <h1 className="font-editorial text-3xl font-bold text-[#24212B]">
            Confirmez le paiement sur votre téléphone
          </h1>
          <p className="text-sm text-[#5F596E] inline-flex flex-wrap items-center justify-center gap-2">
            <span>
              Commande <strong className="text-[#24212B]">{orderNumber}</strong>
            </span>
            {order && (
              <span className="inline-flex items-center gap-2">
                <span>—</span>
                <PaymentMethodLogo
                  method={order.paymentMethod}
                  size="sm"
                  showLabel
                />
                <span>({formatMGA(order.totalMinor)})</span>
              </span>
            )}
          </p>
        </div>

        <div className="rounded-2xl bg-white border border-[#A77CC3]/15 p-5 text-sm text-[#5F596E] space-y-2">
          <div className="inline-flex items-center gap-2 text-[#A77CC3] font-semibold">
            <Loader2 className="w-4 h-4 animate-spin" />
            En attente de la confirmation serveur du prestataire...
          </div>
          <p className="text-xs">
            Dès réception du webhook signé confirmant le règlement, cette page basculera automatiquement vers votre confirmation de commande.
          </p>
        </div>

        {error && <p className="text-sm text-rose-600">{error}</p>}

        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="inline-flex items-center gap-1.5 rounded-full bg-white border border-[#A77CC3]/30 px-5 py-2.5 text-xs font-semibold text-[#24212B] cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Actualiser le statut
          </button>
          <Link
            href="/compte"
            className="inline-flex items-center gap-1.5 rounded-full jupiter-gradient-bg px-5 py-2.5 text-xs font-semibold text-white"
          >
            <ShieldCheck className="w-3.5 h-3.5" /> Suivre depuis mon compte
          </Link>
        </div>
      </div>
    </div>
  );
}
