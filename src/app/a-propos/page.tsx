import React from "react";
import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import {
  ArrowRight,
  BookOpen,
  Globe2,
  Lightbulb,
  Sparkles,
} from "lucide-react";
import { getSiteSettings } from "@/lib/settings";
import { JupiterPlanet } from "@/components/JupiterPlanet";
import { Tilt3DCard } from "@/components/three/Tilt3DCard";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "À propos de Maison d'Édition Jupiter",
  description:
    "Découvrez l'histoire, la mission et les valeurs de Maison d'Édition Jupiter, maison d'édition généraliste basée à Madagascar.",
};

export default async function AProposPage() {
  const settings = await getSiteSettings();

  return (
    <div className="relative overflow-x-clip">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-0 w-[760px] h-[420px] rounded-full blur-3xl opacity-55"
        style={{
          background:
            "radial-gradient(circle, rgba(185,161,230,0.38), rgba(230,166,200,0.24) 52%, transparent 74%)",
        }}
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 sm:py-20 space-y-20">
        {/* Hero with live 3D Jupiter Planet */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-5">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/90 border border-[#A77CC3]/25 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.2em] text-[#8B61B0] shadow-2xs">
              <Sparkles className="w-3.5 h-3.5 text-[#A77CC3]" />{" "}
              {settings.tagline}
            </span>
            <h1 className="font-editorial text-4xl sm:text-5xl lg:text-6xl font-bold text-[#1C1824] leading-[1.06] tracking-tight">
              {settings.universeTitle}
            </h1>
            <p className="text-base sm:text-lg text-[#625B70] leading-relaxed max-w-2xl">
              {settings.universeText}
            </p>
            <p className="font-editorial text-lg font-semibold text-[#8B61B0] italic">
              « {settings.motto} »
            </p>
            <div className="pt-3 flex flex-wrap gap-3">
              <Link
                href="/boutique"
                className="inline-flex items-center gap-2 rounded-full jupiter-gradient-bg px-7 py-3.5 text-sm font-semibold text-white shadow-[0_14px_30px_-10px_rgba(152,107,189,0.8)] hover:opacity-95 transition"
              >
                Explorer notre catalogue <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 rounded-full bg-white border border-[#A77CC3]/30 px-7 py-3.5 text-sm font-semibold text-[#1C1824] hover:bg-[#F5F0FC] transition"
              >
                Nous contacter
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 flex justify-center">
            <div className="relative w-full max-w-[440px] aspect-square rounded-[36px] jupiter-glass-card jupiter-studio-stage flex items-center justify-center p-4 shadow-[0_32px_70px_-28px_rgba(109,71,142,0.3)]">
              <JupiterPlanet size="xl" />
            </div>
          </div>
        </section>

        {/* Values in 3D Tilt Glass Cards */}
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
              text: "De l'édition papier façonnée à la demande à l'expérience librairie 3D moderne, nous valorisons de nouveaux récits et formats accessibles.",
            },
            {
              icon: Globe2,
              title: "Ancrage à Madagascar, ouverture internationale",
              text: "Basée à Malaza Tanjombato, la Maison d'Édition Jupiter rayonne auprès des lecteurs à Madagascar et dans le monde entier.",
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <Tilt3DCard key={item.title} maxTilt={6} className="rounded-[28px]">
                <div className="h-full rounded-[28px] jupiter-glass-card p-7 space-y-4">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#F5ECFC] to-[#FCEEF7] border border-[#A77CC3]/25 flex items-center justify-center text-[#8B61B0]">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h2 className="font-editorial text-2xl font-bold text-[#1C1824]">
                    {item.title}
                  </h2>
                  <p className="text-sm text-[#625B70] leading-relaxed">
                    {item.text}
                  </p>
                </div>
              </Tilt3DCard>
            );
          })}
        </section>

        {/* Official Banner & Coordinates Architectural Split */}
        <section className="rounded-[34px] overflow-hidden jupiter-glass-card grid grid-cols-1 lg:grid-cols-12 items-center shadow-[0_28px_64px_-28px_rgba(109,71,142,0.28)]">
          <div className="lg:col-span-7 relative aspect-[1600/837]">
            <Image
              src={settings.heroBannerUrl || "/images/bannier-jupiter.webp"}
              alt="Maison d'Édition Jupiter"
              fill
              unoptimized
              sizes="(max-width: 1024px) 100vw, 60vw"
              className="object-cover"
            />
          </div>
          <div className="lg:col-span-5 p-8 sm:p-10 space-y-5 bg-white/85">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#8B61B0] mb-1">
                Siège éditorial
              </p>
              <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-[#1C1824]">
                Nos coordonnées officielles
              </h2>
            </div>
            <ul className="space-y-2.5 text-sm text-[#625B70]">
              <li>
                <strong className="text-[#1C1824]">Adresse :</strong>{" "}
                {settings.address}
              </li>
              <li>
                <strong className="text-[#1C1824]">Email :</strong>{" "}
                <a
                  href={`mailto:${settings.email}`}
                  className="hover:text-[#8B61B0] transition"
                >
                  {settings.email}
                </a>
              </li>
              <li>
                <strong className="text-[#1C1824]">Téléphones :</strong>{" "}
                {settings.phonePrimary} / {settings.phoneSecondary}
              </li>
              <li>
                <strong className="text-[#1C1824]">Facebook :</strong>{" "}
                {settings.facebook}
              </li>
              <li>
                <strong className="text-[#1C1824]">TikTok :</strong>{" "}
                {settings.tiktok}
              </li>
              <li>
                <strong className="text-[#1C1824]">Instagram :</strong>{" "}
                {settings.instagram}
              </li>
            </ul>
          </div>
        </section>
      </div>
    </div>
  );
}
