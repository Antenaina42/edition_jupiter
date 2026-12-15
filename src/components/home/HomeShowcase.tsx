"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowRight, BookOpen, Compass, Sparkles, Star } from "lucide-react";
import { JupiterPlanet } from "@/components/JupiterPlanet";
import { BookCard, type BookCardData } from "@/components/books/BookCard";
import type { SiteSettingsBundle } from "@/lib/settings";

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
  newestBooks: BookCardData[];
  bestSellers: BookCardData[];
  editorialBooks: BookCardData[];
  categories: CategoryCard[];
}

export function HomeShowcase({
  settings,
  newestBooks,
  bestSellers,
  editorialBooks,
  categories,
}: HomeShowcaseProps) {
  const heroCovers = (newestBooks.length > 0 ? newestBooks : editorialBooks).slice(0, 5);

  return (
    <>
      {/* HERO SECTION */}
      <section
        className="relative overflow-hidden border-b border-[#A77CC3]/15"
        style={{
          background:
            "radial-gradient(circle at 82% 24%, rgba(230,166,200,0.28) 0%, rgba(185,161,230,0.22) 32%, rgba(250,249,253,0.9) 64%, #FFFFFF 100%)",
        }}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 sm:py-22 lg:py-26">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7 }}
              className="lg:col-span-7 space-y-6"
            >
              <div className="inline-flex items-center gap-2 rounded-full bg-white/90 border border-[#A77CC3]/25 px-4 py-1.5 shadow-xs">
                <Sparkles className="w-3.5 h-3.5 text-[#A77CC3]" />
                <span className="text-xs font-semibold tracking-wide text-[#5F596E]">
                  {settings.tagline}
                </span>
              </div>

              <h1 className="font-editorial text-4xl sm:text-5xl lg:text-[3.4rem] font-bold tracking-tight text-[#24212B] leading-[1.12]">
                {settings.heroTitle}
              </h1>

              <p className="text-base sm:text-lg text-[#5F596E] max-w-2xl leading-relaxed">
                {settings.heroDescription}
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <Link
                  href="/boutique"
                  className="inline-flex items-center gap-2 rounded-full jupiter-gradient-bg px-7 py-3.5 text-sm font-semibold text-white shadow-[0_14px_30px_-10px_rgba(167,124,195,0.7)] hover:opacity-95 transition"
                >
                  Explorer les livres
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/a-propos"
                  className="inline-flex items-center gap-2 rounded-full bg-white border border-[#A77CC3]/30 px-7 py-3.5 text-sm font-semibold text-[#24212B] hover:bg-[#F5F4F8] transition"
                >
                  Découvrir Jupiter
                </Link>
              </div>

              <div className="pt-4 grid grid-cols-3 gap-6 max-w-md border-t border-[#A77CC3]/15">
                <div>
                  <p className="font-editorial text-2xl font-bold text-[#24212B]">
                    {categories.length}
                  </p>
                  <p className="text-xs text-[#5F596E]">Collections</p>
                </div>
                <div>
                  <p className="font-editorial text-2xl font-bold text-[#24212B]">
                    MGA
                  </p>
                  <p className="text-xs text-[#5F596E]">Paiement local & sécurisé</p>
                </div>
                <div>
                  <p className="font-editorial text-2xl font-bold text-[#24212B]">
                    Madagascar
                  </p>
                  <p className="text-xs text-[#5F596E]">Livraison nationale</p>
                </div>
              </div>
            </motion.div>

            {/* Planet + Perspective Bookshelf Showcase */}
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.85, delay: 0.1 }}
              className="lg:col-span-5 relative flex flex-col items-center justify-center"
            >
              <JupiterPlanet
                size="xl"
                className="animate-float-gentle"
                showOrbitingBooks={true}
              />

              {/* Perspective Marble Book Showcase */}
              {heroCovers.length > 0 && (
                <div className="relative z-10 -mt-12 w-full max-w-md">
                  <div className="flex items-end justify-center gap-2.5 sm:gap-3 px-4">
                    {heroCovers.map((book, idx) => (
                      <Link
                        key={book.id}
                        href={`/livres/${book.slug}`}
                        className="group relative w-18 sm:w-22 aspect-[3/4] rounded-lg overflow-hidden bg-white shadow-[0_14px_24px_-8px_rgba(36,33,43,0.28)] border border-white transition-all duration-300 hover:-translate-y-2.5 hover:scale-105"
                        style={{
                          transform: `perspective(600px) rotateY(${
                            (idx - 2) * 5
                          }deg)`,
                        }}
                        title={book.title}
                      >
                        <Image
                          src={book.coverImageUrl}
                          alt={book.title}
                          fill
                          unoptimized
                          sizes="96px"
                          className="object-cover"
                        />
                      </Link>
                    ))}
                  </div>
                  <div className="h-3.5 mx-2 rounded-full jupiter-marble-shelf border border-white/80" />
                </div>
              )}
            </motion.div>
          </div>
        </div>
      </section>

      {/* SECTION NOUVEAUTÉS */}
      <section className="py-18 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#A77CC3] mb-1.5">
              Catalogue dynamique
            </p>
            <h2 className="font-editorial text-3xl sm:text-4xl font-bold text-[#24212B]">
              Nouveautés & Parutions
            </h2>
          </div>
          <Link
            href="/boutique?sort=newest"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#A77CC3] hover:text-[#24212B] transition"
          >
            Voir tout le catalogue <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {newestBooks.length === 0 ? (
          <div className="rounded-2xl bg-[#FAF9FD] border border-[#A77CC3]/15 p-10 text-center text-sm text-[#5F596E]">
            Les ouvrages du catalogue apparaîtront ici dès l&apos;initialisation de la base MySQL.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {newestBooks.map((book) => (
              <BookCard key={book.id} book={book} />
            ))}
          </div>
        )}
      </section>

      {/* SECTION NOS COLLECTIONS */}
      <section className="py-18 bg-[#FAF9FD] border-y border-[#A77CC3]/12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#A77CC3] mb-1.5">
                Univers thématiques
              </p>
              <h2 className="font-editorial text-3xl sm:text-4xl font-bold text-[#24212B]">
                Nos collections
              </h2>
            </div>
            <Link
              href="/collections"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#A77CC3] hover:text-[#24212B] transition"
            >
              Toutes les collections <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {categories.map((cat, idx) => (
              <motion.div
                key={cat.id}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: idx * 0.04 }}
              >
                <Link
                  href={`/boutique?category=${encodeURIComponent(cat.slug)}`}
                  className="group block h-full rounded-2xl bg-white border border-[#A77CC3]/18 p-6 shadow-xs hover:shadow-[0_18px_40px_-16px_rgba(167,124,195,0.3)] hover:border-[#A77CC3]/45 transition-all"
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#E6A6C8]/30 to-[#B9A1E6]/35 flex items-center justify-center text-[#A77CC3]">
                      <Compass className="w-5 h-5" />
                    </div>
                    <span className="rounded-full bg-[#F5F4F8] px-3 py-1 text-xs font-semibold text-[#5F596E]">
                      {cat._count.books} titre{cat._count.books > 1 ? "s" : ""}
                    </span>
                  </div>
                  <h3 className="font-editorial text-lg font-bold text-[#24212B] group-hover:text-[#A77CC3] transition-colors mb-1.5">
                    {cat.name}
                  </h3>
                  <p className="text-xs text-[#5F596E] line-clamp-2 leading-relaxed">
                    {cat.description || "Découvrez les ouvrages de cette collection."}
                  </p>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION BEST-SELLERS */}
      <section className="py-18 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.2em] text-[#A77CC3] mb-1.5">
              <Star className="w-3.5 h-3.5" /> Classement réel des ventes
            </p>
            <h2 className="font-editorial text-3xl sm:text-4xl font-bold text-[#24212B]">
              Best-sellers & Coups de cœur
            </h2>
          </div>
          <Link
            href="/boutique?sort=popular"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#A77CC3] hover:text-[#24212B] transition"
          >
            Explorer la sélection <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {bestSellers.map((book) => (
            <BookCard key={book.id} book={book} />
          ))}
        </div>
      </section>

      {/* SECTION L'UNIVERS JUPITER */}
      <section className="py-18 bg-gradient-to-b from-[#FAF9FD] to-white border-t border-[#A77CC3]/12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 relative">
            <div className="relative rounded-3xl overflow-hidden border border-[#A77CC3]/25 shadow-[0_24px_60px_-20px_rgba(167,124,195,0.35)] aspect-[1600/837] bg-[#F5F4F8]">
              <Image
                src={settings.heroBannerUrl || "/images/bannier-jupiter.webp"}
                alt="Identité visuelle Maison d'Édition Jupiter"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-6 space-y-5">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#F5F4F8] px-4 py-1.5 text-xs font-semibold text-[#A77CC3]">
              <BookOpen className="w-3.5 h-3.5" />
              Maison d&apos;édition généraliste à Madagascar
            </span>
            <h2 className="font-editorial text-3xl sm:text-4xl font-bold text-[#24212B]">
              {settings.universeTitle}
            </h2>
            <p className="text-base text-[#5F596E] leading-relaxed">
              {settings.universeText}
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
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
                  className="rounded-xl bg-white border border-[#A77CC3]/16 px-4 py-3 text-xs font-semibold text-[#24212B] shadow-2xs"
                >
                  {pillar}
                </div>
              ))}
            </div>
            <div className="pt-2">
              <Link
                href="/a-propos"
                className="inline-flex items-center gap-2 rounded-full bg-[#24212B] text-white px-6 py-3 text-sm font-semibold hover:bg-[#3A3545] transition"
              >
                En savoir plus sur notre mission
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION NOS DERNIÈRES PUBLICATIONS (ÉDITORIAL) */}
      {editorialBooks.length > 0 && (
        <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#A77CC3] mb-2">
              Vitrine éditoriale
            </p>
            <h2 className="font-editorial text-3xl sm:text-4xl font-bold text-[#24212B]">
              Nos dernières publications
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {editorialBooks.slice(0, 2).map((book) => (
              <Link
                key={book.id}
                href={`/livres/${book.slug}`}
                className="group flex flex-col sm:flex-row gap-6 rounded-3xl bg-[#FAF9FD] border border-[#A77CC3]/18 p-6 hover:shadow-[0_20px_50px_-18px_rgba(167,124,195,0.28)] transition-all"
              >
                <div className="relative w-full sm:w-40 aspect-[3/4] rounded-2xl overflow-hidden shrink-0 bg-white shadow-md">
                  <Image
                    src={book.coverImageUrl}
                    alt={book.title}
                    fill
                    sizes="180px"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="flex flex-col justify-between py-1">
                  <div>
                    <span className="inline-block rounded-full bg-white border border-[#A77CC3]/25 px-3 py-1 text-[11px] font-semibold text-[#A77CC3] mb-3">
                      {book.category.name}
                    </span>
                    <h3 className="font-editorial text-xl font-bold text-[#24212B] group-hover:text-[#A77CC3] transition-colors mb-2">
                      {book.title}
                    </h3>
                    <p className="text-sm font-medium text-[#5F596E]">
                      Par {book.author.name}
                    </p>
                  </div>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#A77CC3]">
                    Découvrir cet ouvrage <ArrowRight className="w-4 h-4" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
