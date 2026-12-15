import React from "react";
import Link from "next/link";
import { RotateCcw, XCircle } from "lucide-react";

export default async function PaiementEchecPage({
  params,
}: {
  params: Promise<{ orderNumber: string }>;
}) {
  const { orderNumber } = await params;

  return (
    <div className="mx-auto max-w-2xl px-4 py-18 text-center">
      <div className="rounded-3xl bg-white border border-rose-200 p-8 sm:p-12 shadow-sm space-y-6">
        <XCircle className="w-14 h-14 text-rose-500 mx-auto" />
        <div className="space-y-2">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-rose-600">
            Paiement non abouti
          </p>
          <h1 className="font-editorial text-3xl font-bold text-[#24212B]">
            Le paiement n&apos;a pas pu être confirmé
          </h1>
          <p className="text-sm text-[#5F596E]">
            La transaction associée à la commande <strong>{orderNumber}</strong> a été annulée, expirée ou refusée. Les stocks réservés ont été libérés automatiquement.
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link
            href="/boutique"
            className="inline-flex items-center gap-1.5 rounded-full jupiter-gradient-bg px-6 py-3 text-sm font-semibold text-white"
          >
            <RotateCcw className="w-4 h-4" /> Retourner à la boutique
          </Link>
          <Link
            href="/contact"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#F5F4F8] px-6 py-3 text-sm font-semibold text-[#24212B]"
          >
            Contacter le support
          </Link>
        </div>
      </div>
    </div>
  );
}
