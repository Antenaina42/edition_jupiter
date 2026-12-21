import React from "react";
import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { ArrowRight, Compass, Sparkles } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { Tilt3DCard } from "@/components/three/Tilt3DCard";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Nos collections",
  description:
    "Explorez les collections littéraires, romans, mangas, apprentissage du coréen et ouvrages culturels de Maison d'Édition Jupiter.",
};

export default async function CollectionsPage() {
  let categories: {
    id: string;
    name: string;
    slug: string;
    description: string | null;
    imageUrl: string | null;
    books: { id: string; title: string; coverImageUrl: string }[];
    _count: { books: number };
  }[] = [];

  try {
    categories = await prisma.category.findMany({
      where: { isActive: true, deletedAt: null },
      orderBy: [{ displayOrder: "asc" }, { name: "asc" }],
      include: {
        books: {
          where: { status: "PUBLISHED", deletedAt: null },
          take: 3,
          orderBy: [{ salesCount: "desc" }, { createdAt: "desc" }],
          select: { id: true, title: true, coverImageUrl: true },
        },
        _count: {
          select: {
            books: { where: { status: "PUBLISHED", deletedAt: null } },
          },
        },
      },
    });
  } catch {
    categories = [];
  }

  return (
    <div className="relative overflow-x-clip">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[900px] h-[340px] rounded-full blur-3xl opacity-55"
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(185,161,230,0.34), rgba(230,166,200,0.22) 55%, transparent 75%)",
        }}
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-12 pb-20 sm:pt-16 sm:pb-24">
        <div className="max-w-2xl mb-12">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/90 border border-[#A77CC3]/25 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.2em] text-[#8B61B0] shadow-2xs mb-4">
            <Sparkles className="w-3.5 h-3.5 text-[#A77CC3]" />
            Constellations éditoriales
          </span>
          <h1 className="font-editorial text-4xl sm:text-5xl font-bold text-[#1C1824] tracking-tight mb-3">
            Nos{" "}
            <span className="jupiter-gradient-text italic font-semibold">
              collections
            </span>
          </h1>
          <p className="text-base text-[#625B70] leading-relaxed">
            Chaque collection réunit des œuvres soigneusement sélectionnées pour
            éveiller la curiosité, approfondir les connaissances et célébrer le
            plaisir de lire.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
          {categories.map((cat) => (
            <Tilt3DCard key={cat.id} maxTilt={6} className="rounded-[30px]">
              <Link
                href={`/boutique?category=${encodeURIComponent(cat.slug)}`}
                className="group h-full rounded-[30px] jupiter-glass-card hover:border-[#A77CC3]/45 hover:shadow-[0_28px_60px_-22px_rgba(122,82,164,0.3)] transition-all overflow-hidden flex flex-col justify-between"
              >
                {/* Top 3D Fanned Covers Studio Showcase */}
                <div className="relative h-48 jupiter-studio-stage flex items-center justify-center px-6 pt-5 overflow-hidden border-b border-[#A77CC3]/12">
                  {cat.books.length > 0 ? (
                    <div className="relative flex items-center justify-center h-36 w-full">
                      {cat.books.map((b, idx) => {
                        const offsetClass =
                          cat.books.length === 1
                            ? "z-20 scale-100"
                            : idx === 0
                            ? "z-20 -translate-y-1 scale-105"
                            : idx === 1
                            ? "z-10 -translate-x-14 translate-y-2 -rotate-8 opacity-90 group-hover:-translate-x-16 group-hover:-rotate-12"
                            : "z-10 translate-x-14 translate-y-2 rotate-8 opacity-90 group-hover:translate-x-16 group-hover:rotate-12";
                        return (
                          <div
                            key={b.id}
                            className={`absolute w-[84px] h-[120px] rounded-r-[6px] rounded-l-[2px] overflow-hidden bg-white border border-white/90 shadow-[0_16px_28px_-10px_rgba(44,28,70,0.32)] transition-all duration-500 ${offsetClass}`}
                          >
                            <Image
                              src={b.coverImageUrl}
                              alt={b.title}
                              fill
                              unoptimized
                              sizes="90px"
                              className="object-cover"
                            />
                            <div className="pointer-events-none absolute inset-0 book-3d-spine-crease" />
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#E6A6C8]/35 to-[#B9A1E6]/45 flex items-center justify-center text-[#6D478E]">
                      <Compass className="w-8 h-8" />
                    </div>
                  )}

                  <span className="absolute top-3.5 right-3.5 rounded-full bg-white/92 backdrop-blur-md border border-[#A77CC3]/25 px-3 py-1 text-[11px] font-bold text-[#6D478E] shadow-2xs tabular-nums">
                    {cat._count.books} ouvrage{cat._count.books > 1 ? "s" : ""}
                  </span>
                </div>

                {/* Card Copy */}
                <div className="p-6 sm:p-7 flex-1 flex flex-col justify-between bg-white/85">
                  <div>
                    <h2 className="font-editorial text-2xl font-bold text-[#1C1824] group-hover:text-[#6D478E] transition-colors mb-2">
                      {cat.name}
                    </h2>
                    <p className="text-sm text-[#625B70] leading-relaxed">
                      {cat.description ||
                        "Découvrez les titres disponibles dans cette collection."}
                    </p>
                  </div>
                  <div className="mt-6 pt-4 border-t border-[#A77CC3]/12 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#8B61B0] group-hover:gap-2.5 transition-all">
                    Explorer la collection <ArrowRight className="w-4 h-4" />
                  </div>
                </div>
              </Link>
            </Tilt3DCard>
          ))}
        </div>
      </div>
    </div>
  );
}
