import React from "react";
import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { ArrowRight, BookOpen, Globe2, Lightbulb, Sparkles } from "lucide-react";
import { getSiteSettings } from "@/lib/settings";
import { JupiterPlanet } from "@/components/JupiterPlanet";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "À propos de Maison d'Édition Jupiter",
  description:
    "Découvrez l'histoire, la mission et les valeurs de Maison d'Édition Jupiter, maison d'édition généraliste basée à Madagascar.",
};

export default async function AProposPage() {
  const settings = await getSiteSettings();

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 space-y-18">
      {/* Hero */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        <div className="lg:col-span-7 space-y-5">
          <span className="inline-flex items-center gap-2 rounded-full bg-[#FAF9FD] border border-[#A77CC3]/25 px-4 py-1.5 text-xs font-semibold text-[#A77CC3]">
            <Sparkles className="w-3.5 h-3.5" /> {settings.tagline}
          </span>
          <h1 className="font-editorial text-4xl sm:text-5xl font-bold text-[#24212B] leading-tight">
            {settings.universeTitle}
          </h1>
          <p className="text-base sm:text-lg text-[#5F596E] leading-relaxed">
            {settings.universeText}
          </p>
          <p className="text-sm font-semibold text-[#A77CC3] italic">
            « {settings.motto} »
          </p>
          <div className="pt-2 flex flex-wrap gap-3">
            <Link
              href="/boutique"
              className="inline-flex items-center gap-2 rounded-full jupiter-gradient-bg px-6 py-3 text-sm font-semibold text-white"
            >
              Explorer notre catalogue <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 rounded-full bg-[#F5F4F8] px-6 py-3 text-sm font-semibold text-[#24212B]"
            >
              Nous contacter
            </Link>
          </div>
        </div>

        <div className="lg:col-span-5 flex justify-center">
          <JupiterPlanet size="lg" />
        </div>
      </section>

      {/* Values */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          {
            icon: BookOpen,
            title: "Excellence éditoriale",
            text: "Nous accompagnons les auteurs et publions des ouvrages soignés couvrant romans, littérature, jeunesse, bandes dessinées et apprentissage des langues.",
          },
          {
            icon: Lightbulb,
            title: "Créativité & Innovation",
            text: "De l'édition papier à l'expérience librairie numérique moderne, nous valorisons de nouveaux récits et formats accessibles.",
          },
          {
            icon: Globe2,
            title: "Ancrage à Madagascar, ouverture internationale",
            text: "Basée à Malaza Tanjombato, la Maison d'Édition Jupiter rayonne auprès des lecteurs à Madagascar et dans le monde entier.",
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              className="rounded-3xl bg-[#FAF9FD] border border-[#A77CC3]/18 p-7 space-y-3"
            >
              <div className="w-11 h-11 rounded-2xl bg-white border border-[#A77CC3]/20 flex items-center justify-center text-[#A77CC3]">
                <Icon className="w-5 h-5" />
              </div>
              <h2 className="font-editorial text-xl font-bold text-[#24212B]">
                {item.title}
              </h2>
              <p className="text-sm text-[#5F596E] leading-relaxed">
                {item.text}
              </p>
            </div>
          );
        })}
      </section>

      {/* Banner showcase */}
      <section className="rounded-3xl overflow-hidden border border-[#A77CC3]/20 bg-[#FAF9FD] grid grid-cols-1 lg:grid-cols-12 items-center">
        <div className="lg:col-span-7 relative aspect-[1600/837]">
          <Image
            src={settings.heroBannerUrl || "/images/bannier-jupiter.webp"}
            alt="Maison d'Édition Jupiter"
            fill
            sizes="(max-width: 1024px) 100vw, 60vw"
            className="object-cover"
          />
        </div>
        <div className="lg:col-span-5 p-8 space-y-4">
          <h2 className="font-editorial text-2xl font-bold text-[#24212B]">
            Nos coordonnées officielles
          </h2>
          <ul className="space-y-2 text-sm text-[#5F596E]">
            <li>
              <strong>Adresse :</strong> {settings.address}
            </li>
            <li>
              <strong>Email :</strong> {settings.email}
            </li>
            <li>
              <strong>Téléphones :</strong> {settings.phonePrimary} /{" "}
              {settings.phoneSecondary}
            </li>
            <li>
              <strong>Facebook :</strong> {settings.facebook}
            </li>
            <li>
              <strong>TikTok :</strong> {settings.tiktok}
            </li>
            <li>
              <strong>Instagram :</strong> {settings.instagram}
            </li>
          </ul>
        </div>
      </section>
    </div>
  );
}
