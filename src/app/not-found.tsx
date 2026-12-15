import React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { JupiterPlanet } from "@/components/JupiterPlanet";

export default function NotFoundPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-20 text-center space-y-6">
      <div className="flex justify-center">
        <JupiterPlanet size="sm" showOrbitingBooks={false} />
      </div>
      <div className="space-y-2">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#A77CC3]">
          Erreur 404
        </p>
        <h1 className="font-editorial text-4xl font-bold text-[#24212B]">
          Cette planète littéraire reste introuvable
        </h1>
        <p className="text-sm text-[#5F596E]">
          La page demandée n&apos;existe pas ou a été déplacée dans notre galaxie.
        </p>
      </div>
      <div className="flex justify-center gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 rounded-full jupiter-gradient-bg px-6 py-3 text-sm font-semibold text-white"
        >
          <ArrowLeft className="w-4 h-4" /> Retour à l&apos;accueil
        </Link>
        <Link
          href="/boutique"
          className="inline-flex items-center rounded-full bg-[#F5F4F8] px-6 py-3 text-sm font-semibold text-[#24212B]"
        >
          Explorer la boutique
        </Link>
      </div>
    </div>
  );
}
