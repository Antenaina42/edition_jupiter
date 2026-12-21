"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Box,
  Compass,
  Layers,
  ShieldCheck,
  Sparkles,
  Star,
} from "lucide-react";
import { JupiterUniverse3D } from "@/components/three/JupiterUniverse3D";
import { Tilt3DCard } from "@/components/three/Tilt3DCard";
import { BookCard, type BookCardData } from "@/components/books/BookCard";
import type { SiteSettingsBundle } from "@/lib/settings";
import { formatMGA } from "@/lib/constants";

interface CategoryCard {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  imageUrl: string | null;
  _count: { books: number };
}

interface HomeShowcaseProps {
  settings: SiteSettingsBundle;
  totalBooksCount: number;
  newestBooks: BookCardData[];
  bestSellers: BookCardData[];
  editorialBooks: BookCardData[];
  categories: CategoryCard[];
}

const MARQUEE_ITEMS = [
  "MAISON D'ÉDITION JUPITER",
  "AUTEURS MALAGASY",
  "LANGUE CORÉENNE",
  "IMPRESSION À LA COMMANDE",
  "DÉVELOPPEMENT PERSONNEL",
  "BUSINESS & LEADERSHIP",
  "LIVRAISON NATIONALE MADAGASCAR",
  "PAIEMENT PAPI.MG SÉCURISÉ",
];

export function HomeShowcase({
  settings,
  totalBooksCount,
  newestBooks,
  bestSellers,
  editorialBooks,
  categories,
}: HomeShowcaseProps) {
  const heroBooks = (
    editorialBooks.length > 0 ? editorialBooks : newestBooks
  ).slice(0, 5);
  const heroCoverUrls = heroBooks.map((b) => b.coverImageUrl);

  const featuredCollections = categories.slice(0, 2);
  const otherCollections = categories.slice(2);

  return (
    <>
      {/* =====================================================================
          ACT 1 — CINEMATIC LUMINOUS 3D STUDIO HERO
      ===================================================================== */}
      <section className="relative overflow-hidden pt-4 pb-16 sm:pt-8 sm:pb-24">
        {/* Soft atmospheric pastel light glows */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 right-[-6%] w-[560px] h-[560px] rounded-full blur-3xl opacity-45"
          style={{
            background:
              "radial-gradient(circle, rgba(230,166,200,0.48) 0%, rgba(185,161,230,0.34) 48%, transparent 74%)",
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 left-[-8%] w-[460px] h-[460px] rounded-full blur-3xl opacity-35"
          style={{
            background:
              "radial-gradient(circle, rgba(185,161,230,0.42) 0%, rgba(255,255,255,0) 70%)",
          }}
        />

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
            {/* Left Editorial Typography Column */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-6 space-y-6"
            >
              <div className="inline-flex items-center gap-2 rounded-full jupiter-glass px-4 py-1.5">
                <span className="w-2 h-2 rounded-full jupiter-gradient-bg animate-pulse" />
                <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#6D478E]">
                  {settings.tagline}
                </span>
              </div>

              <h1 className="font-editorial text-4xl sm:text-5xl xl:text-[3.85rem] font-bold tracking-tight text-[#1C1824] leading-[1.06]">
                Un univers{" "}
                <span className="italic font-normal jupiter-gradient-text">
                  à découvrir.
                </span>
                <br />
                Des histoires{" "}
                <span className="italic font-normal text-[#6D478E]">
                  à vivre.
                </span>
              </h1>

              <p className="text-base sm:text-lg text-[#625B70] max-w-xl leading-relaxed">
                {settings.heroDescription}
              </p>

              {/* Sculptural CTA Buttons */}
              <div className="flex flex-wrap items-center gap-3.5 pt-1">
                <Link
                  href="/boutique"
                  className="group inline-flex items-center gap-2.5 rounded-full jupiter-gradient-bg px-8 py-4 text-sm font-semibold text-white shadow-[0_18px_36px_-12px_rgba(152,107,189,0.8)] hover:shadow-[0_22px_44px_-10px_rgba(152,107,189,0.92)] hover:-translate-y-0.5 transition-all"
                >
                  <span>Explorer la boutique</span>
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </Link>
                <Link
                  href="/collections"
                  className="inline-flex items-center gap-2 rounded-full jupiter-glass px-7 py-4 text-sm font-semibold text-[#1C1824] hover:bg-white transition"
                >
                  <Compass className="w-4 h-4 text-[#8B61B0]" />
                  <span>Nos collections</span>
                </Link>
              </div>

              {/* Luminous Metrics Glass Strip */}
              <div className="pt-4 grid grid-cols-3 gap-3 max-w-lg">
                <div className="rounded-2xl jupiter-glass-card px-4 py-3.5">
                  <p className="font-editorial text-2xl sm:text-3xl font-bold text-[#1C1824] tabular-nums">
                    {totalBooksCount || newestBooks.length}
                  </p>
                  <p className="text-[11px] font-medium text-[#625B70] mt-0.5">
                    Titres édités
                  </p>
                </div>
                <div className="rounded-2xl jupiter-glass-card px-4 py-3.5">
                  <p className="font-editorial text-2xl sm:text-3xl font-bold text-[#1C1824] tabular-nums">
                    {categories.length}
                  </p>
                  <p className="text-[11px] font-medium text-[#625B70] mt-0.5">
                    Collections
                  </p>
                </div>
                <div className="rounded-2xl jupiter-glass-card px-4 py-3.5">
                  <p className="font-editorial text-2xl sm:text-3xl font-bold jupiter-gradient-text">
                    MGA
                  </p>
                  <p className="text-[11px] font-medium text-[#625B70] mt-0.5">
                    Paiement Papi.mg
                  </p>
                </div>
              </div>
            </motion.div>

            {/* Right Column — Full Interactive WebGL 3D Jupiter Universe */}
            <motion.div
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.9, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-6 relative"
            >
              <div className="relative rounded-[36px] jupiter-glass-card p-3 sm:p-4 overflow-hidden">
                {/* Soft inner radial light */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      "radial-gradient(circle at 50% 44%, rgba(255,255,255,0.95) 0%, rgba(246,241,254,0.65) 56%, rgba(234,224,249,0.5) 100%)",
                  }}
                />

                {/* Real WebGL 3D Canvas */}
                <div className="relative z-10 w-full h-[350px] sm:h-[430px] lg:h-[480px]">
                  <JupiterUniverse3D
                    className="w-full h-full"
                    bookCovers={heroCoverUrls}
                    interactive={true}
                    variant="hero"
                  />
                </div>

                {/* Floating Glass Badges around the 3D Stage */}
                <div className="pointer-events-none absolute top-5 left-5 z-20 inline-flex items-center gap-1.5 rounded-full jupiter-glass px-3.5 py-1.5 text-[11px] font-semibold text-[#6D478E]">
                  <Box className="w-3.5 h-3.5" />
                  <span>Globe 3D interactif • Glissez</span>
                </div>

                <div className="pointer-events-none hidden sm:flex absolute bottom-5 right-5 z-20 items-center gap-2 rounded-2xl jupiter-glass px-4 py-2.5 text-xs">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                  <div className="leading-tight">
                    <p className="font-bold text-[#1C1824]">À la commande</p>
                    <p className="text-[11px] text-[#625B70]">
                      Imprimé &amp; livré à Madagascar
                    </p>
                  </div>
                </div>

                {/* Mini 3D Book Preview Ribbon at Bottom Left */}
                {heroBooks.length > 0 && (
                  <div className="relative sm:absolute sm:bottom-5 sm:left-5 z-20 mt-2 sm:mt-0 flex items-center gap-2 px-2 pb-2 sm:p-0">
                    {heroBooks.slice(0, 4).map((book) => (
                      <Link
                        key={book.id}
                        href={`/livres/${book.slug}`}
                        title={book.title}
                        className="group relative w-11 h-15 rounded-lg overflow-hidden bg-white border-2 border-white shadow-[0_10px_20px_-6px_rgba(36,24,58,0.3)] transition-all duration-300 hover:-translate-y-2 hover:scale-110"
                      >
                        <Image
                          src={book.coverImageUrl}
                          alt={book.title}
                          fill
                          unoptimized
                          sizes="56px"
                          className="object-cover"
                        />
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          EDITORIAL KINETIC RIBBON
      ===================================================================== */}
      <div className="border-y border-[#A77CC3]/15 bg-white/75 backdrop-blur-md py-3.5 overflow-hidden">
        <div className="flex whitespace-nowrap animate-marquee-editorial">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
            <span
              key={`${item}-${idx}`}
              className="inline-flex items-center gap-6 px-6 text-[11px] font-bold uppercase tracking-[0.26em] text-[#6D478E]/80"
            >
              <span>{item}</span>
              <Sparkles className="w-3 h-3 text-[#E6A6C8]" />
            </span>
          ))}
        </div>
      </div>

      {/* =====================================================================
          ACT 2 — NOUVEAUTÉS & PARUTIONS (3D BOOK GALLERY)
      ===================================================================== */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
          <div>
            <p className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.26em] text-[#8B61B0] mb-2">
              <Layers className="w-3.5 h-3.5" /> Galerie 3D dynamique
            </p>
            <h2 className="font-editorial text-3xl sm:text-5xl font-bold text-[#1C1824] tracking-tight">
              Nouveautés &amp;{" "}
              <span className="italic font-normal jupiter-gradient-text">
                Parutions
              </span>
            </h2>
          </div>
          <Link
            href="/boutique?sort=newest"
            className="group inline-flex items-center gap-2 rounded-full jupiter-glass px-5 py-2.5 text-xs font-semibold text-[#6D478E] hover:bg-white transition self-start sm:self-auto"
          >
            Voir les {totalBooksCount || newestBooks.length} ouvrages
            <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        {newestBooks.length === 0 ? (
          <div className="rounded-3xl jupiter-glass-card p-12 text-center text-sm text-[#625B70]">
            Les ouvrages du catalogue apparaîtront ici dès l&apos;initialisation de la base MySQL.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-7">
            {newestBooks.map((book) => (
              <BookCard key={book.id} book={book} />
            ))}
          </div>
        )}
      </section>

      {/* =====================================================================
          ACT 3 — BENTO COLLECTIONS STUDIO ("NOS COLLECTIONS")
      ===================================================================== */}
      <section className="py-20 relative overflow-hidden border-y border-[#A77CC3]/14 bg-gradient-to-b from-[#FAF7FE]/90 via-white/95 to-[#FAF7FE]/90">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.26em] text-[#8B61B0] mb-2">
                Univers thématiques
              </p>
              <h2 className="font-editorial text-3xl sm:text-5xl font-bold text-[#1C1824] tracking-tight">
                Nos{" "}
                <span className="italic font-normal jupiter-gradient-text">
                  collections
                </span>
              </h2>
            </div>
            <Link
              href="/collections"
              className="group inline-flex items-center gap-2 rounded-full jupiter-glass px-5 py-2.5 text-xs font-semibold text-[#6D478E] hover:bg-white transition self-start sm:self-auto"
            >
              Toutes les collections
              <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>

          {/* Top 2 Hero Bento Collection Portals */}
          {featuredCollections.length > 0 && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
              {featuredCollections.map((cat, idx) => (
                <Tilt3DCard key={cat.id} maxTilt={5} className="rounded-[30px]">
                  <Link
                    href={`/boutique?category=${encodeURIComponent(cat.slug)}`}
                    className="group relative h-full flex flex-col sm:flex-row items-center justify-between gap-6 rounded-[30px] p-7 sm:p-8 overflow-hidden border border-[#A77CC3]/20 shadow-[0_22px_54px_-22px_rgba(109,71,142,0.22)] transition-all"
                    style={{
                      background:
                        idx === 0
                          ? "linear-gradient(135deg, #FFFFFF 0%, #FDF3F8 55%, #F4E9FA 100%)"
                          : "linear-gradient(135deg, #FFFFFF 0%, #F4F0FC 55%, #EBE3FA 100%)",
                    }}
                  >
                    <div className="space-y-3.5 flex-1">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-white/90 border border-[#A77CC3]/22 px-3.5 py-1 text-[11px] font-bold text-[#6D478E]">
                        {cat._count.books} titre{cat._count.books > 1 ? "s" : ""}
                      </span>
                      <h3 className="font-editorial text-2xl sm:text-3xl font-bold text-[#1C1824] group-hover:text-[#6D478E] transition-colors">
                        {cat.name}
                      </h3>
                      <p className="text-sm text-[#625B70] leading-relaxed line-clamp-2 max-w-md">
                        {cat.description ||
                          "Découvrez les ouvrages sélectionnés de cette collection."}
                      </p>
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#6D478E] pt-1">
                        Explorer la collection
                        <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </span>
                    </div>

                    {cat.imageUrl && (
                      <div className="book-3d-scene shrink-0">
                        <div className="book-3d-object relative w-28 sm:w-32 aspect-[3/4] rounded-r-md overflow-hidden bg-white border border-white">
                          <Image
                            src={cat.imageUrl}
                            alt={cat.name}
                            fill
                            unoptimized
                            sizes="140px"
                            className="object-cover"
                          />
                          <div className="pointer-events-none absolute inset-0 book-3d-spine-crease" />
                        </div>
                      </div>
                    )}
                  </Link>
                </Tilt3DCard>
              ))}
            </div>
          )}

          {/* Secondary Collections Pearl Bento Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {otherCollections.map((cat) => (
              <Tilt3DCard key={cat.id} maxTilt={6} className="rounded-3xl">
                <Link
                  href={`/boutique?category=${encodeURIComponent(cat.slug)}`}
                  className="group flex flex-col justify-between h-full rounded-3xl jupiter-glass-card p-6 hover:border-[#A77CC3]/45 transition-all"
                >
                  <div>
                    <div className="flex items-center justify-between gap-3 mb-5">
                      {cat.imageUrl ? (
                        <div className="relative w-12 h-16 rounded-lg overflow-hidden bg-white border border-[#A77CC3]/20 shadow-sm shrink-0">
                          <Image
                            src={cat.imageUrl}
                            alt={cat.name}
                            fill
                            unoptimized
                            sizes="56px"
                            className="object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                        </div>
                      ) : (
                        <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#E6A6C8]/30 to-[#B9A1E6]/40 flex items-center justify-center text-[#6D478E]">
                          <Compass className="w-5 h-5" />
                        </div>
                      )}
                      <span className="rounded-full bg-[#F6F2FB] border border-[#A77CC3]/16 px-3 py-1 text-[11px] font-bold text-[#6D478E]">
                        {cat._count.books} titre{cat._count.books > 1 ? "s" : ""}
                      </span>
                    </div>
                    <h3 className="font-editorial text-lg font-bold text-[#1C1824] group-hover:text-[#6D478E] transition-colors mb-1.5">
                      {cat.name}
                    </h3>
                    <p className="text-xs text-[#625B70] line-clamp-2 leading-relaxed">
                      {cat.description ||
                        "Découvrez les ouvrages de cette collection."}
                    </p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-[#A77CC3]/10 flex items-center justify-between text-xs font-semibold text-[#8B61B0]">
                    <span>Explorer</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                  </div>
                </Link>
              </Tilt3DCard>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          ACT 4 — BEST-SELLERS & COUPS DE CŒUR
      ===================================================================== */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
          <div>
            <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.26em] text-[#8B61B0] mb-2">
              <Star className="w-3.5 h-3.5" /> Sélection des lecteurs
            </p>
            <h2 className="font-editorial text-3xl sm:text-5xl font-bold text-[#1C1824] tracking-tight">
              Best-sellers &amp;{" "}
              <span className="italic font-normal jupiter-gradient-text">
                Coups de cœur
              </span>
            </h2>
          </div>
          <Link
            href="/boutique?sort=popular"
            className="group inline-flex items-center gap-2 rounded-full jupiter-glass px-5 py-2.5 text-xs font-semibold text-[#6D478E] hover:bg-white transition self-start sm:self-auto"
          >
            Explorer la sélection
            <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-7">
          {bestSellers.map((book, idx) => (
            <BookCard
              key={book.id}
              book={book}
              rankBadge={`N° 0${idx + 1}`}
            />
          ))}
        </div>
      </section>

      {/* =====================================================================
          ACT 5 — L'UNIVERS JUPITER (ARCHITECTURAL STORY STAGE)
      ===================================================================== */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl rounded-[38px] jupiter-glass-card p-6 sm:p-10 lg:p-14 relative overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-28 -right-28 w-80 h-80 rounded-full blur-3xl opacity-40"
            style={{
              background:
                "radial-gradient(circle, rgba(230,166,200,0.6), transparent 70%)",
            }}
          />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-6">
              <Tilt3DCard maxTilt={5} className="rounded-3xl">
                <div className="relative rounded-3xl overflow-hidden border-2 border-white shadow-[0_28px_68px_-20px_rgba(109,71,142,0.34)] aspect-[1600/837] bg-[#F5F2FA]">
                  <Image
                    src={settings.heroBannerUrl || "/images/bannier-jupiter.webp"}
                    alt="Identité visuelle Maison d'Édition Jupiter"
                    fill
                    unoptimized
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-cover"
                  />
                </div>
              </Tilt3DCard>
            </div>

            <div className="lg:col-span-6 space-y-5">
              <span className="inline-flex items-center gap-2 rounded-full bg-white border border-[#A77CC3]/24 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-[#6D478E]">
                <BookOpen className="w-3.5 h-3.5" />
                Maison d&apos;édition à Madagascar
              </span>

              <h2 className="font-editorial text-3xl sm:text-4xl font-bold text-[#1C1824] leading-tight">
                {settings.universeTitle}
              </h2>

              <p className="text-base text-[#625B70] leading-relaxed">
                {settings.universeText}
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 pt-2">
                {[
                  "Connaissance",
                  "Créativité",
                  "Innovation",
                  "Culture",
                  "Découverte",
                  "Excellence",
                ].map((pillar) => (
                  <div
                    key={pillar}
                    className="rounded-2xl bg-white/90 border border-[#A77CC3]/16 px-4 py-3 text-xs font-semibold text-[#1C1824] flex items-center gap-2 shadow-2xs"
                  >
                    <span className="w-1.5 h-1.5 rounded-full jupiter-gradient-bg shrink-0" />
                    <span>{pillar}</span>
                  </div>
                ))}
              </div>

              <div className="pt-3">
                <Link
                  href="/a-propos"
                  className="group inline-flex items-center gap-2 rounded-full bg-[#1C1824] text-white px-7 py-3.5 text-sm font-semibold hover:bg-[#312A3E] transition shadow-md"
                >
                  Découvrir notre maison
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          ACT 6 — VITRINE ÉDITORIALE 3D
      ===================================================================== */}
      {editorialBooks.length > 0 && (
        <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <p className="text-[11px] font-bold uppercase tracking-[0.26em] text-[#8B61B0] mb-2">
              Vitrine éditoriale 3D
            </p>
            <h2 className="font-editorial text-3xl sm:text-5xl font-bold text-[#1C1824]">
              Nos dernières{" "}
              <span className="italic font-normal jupiter-gradient-text">
                publications
              </span>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {editorialBooks.slice(0, 2).map((book) => (
              <Tilt3DCard key={book.id} maxTilt={5} className="rounded-[30px]">
                <Link
                  href={`/livres/${book.slug}`}
                  className="group flex flex-col sm:flex-row gap-7 rounded-[30px] jupiter-glass-card p-6 sm:p-7 hover:border-[#A77CC3]/45 transition-all h-full items-center"
                >
                  <div className="book-3d-scene shrink-0 py-2">
                    <div className="relative flex items-stretch">
                      <div className="book-3d-object relative w-36 sm:w-40 aspect-[3/4] rounded-r-md overflow-hidden bg-white border border-white">
                        <Image
                          src={book.coverImageUrl}
                          alt={book.title}
                          fill
                          unoptimized
                          sizes="180px"
                          className="object-cover"
                        />
                        <div className="pointer-events-none absolute inset-0 book-3d-spine-crease" />
                      </div>
                      <div className="w-[7px] my-[4px] -ml-[2px] rounded-r-[3px] book-3d-pages" />
                    </div>
                  </div>

                  <div className="flex flex-col justify-between flex-1 h-full space-y-4">
                    <div>
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-white border border-[#A77CC3]/25 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#6D478E] mb-3">
                        {book.category.name}
                      </span>
                      <h3 className="font-editorial text-2xl font-bold text-[#1C1824] group-hover:text-[#6D478E] transition-colors mb-1.5 leading-snug">
                        {book.title}
                      </h3>
                      <p className="text-sm font-medium text-[#625B70]">
                        Par {book.author.name}
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-4 border-t border-[#A77CC3]/12">
                      <span className="text-lg font-bold text-[#1C1824]">
                        {formatMGA(book.priceMinor)}
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#6D478E]">
                        <Box className="w-3.5 h-3.5" />
                        Explorer en 3D
                        <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                      </span>
                    </div>
                  </div>
                </Link>
              </Tilt3DCard>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
