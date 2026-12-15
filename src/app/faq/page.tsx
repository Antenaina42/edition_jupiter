import React from "react";
import type { Metadata } from "next";
import { getSiteSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Foire aux questions (FAQ)",
  description: "Réponses aux questions fréquentes sur Maison d'Édition Jupiter.",
};

export default async function FaqPage() {
  const settings = await getSiteSettings();

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 py-14 space-y-8">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#A77CC3] mb-2">
          Aide & Accompagnement
        </p>
        <h1 className="font-editorial text-4xl font-bold text-[#24212B]">
          Questions fréquentes (FAQ)
        </h1>
      </div>

      <div className="space-y-4">
        {settings.faqItems.map((item, idx) => (
          <div
            key={idx}
            className="rounded-2xl bg-white border border-[#A77CC3]/18 p-6 shadow-2xs space-y-2"
          >
            <h2 className="font-editorial text-lg font-bold text-[#24212B]">
              {item.question}
            </h2>
            <p className="text-sm text-[#5F596E] leading-relaxed">{item.answer}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
