import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, Compass } from "lucide-react";
import { prisma } from "@/lib/prisma";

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
    _count: { books: number };
  }[] = [];

  try {
    categories = await prisma.category.findMany({
      where: { isActive: true, deletedAt: null },
      orderBy: [{ displayOrder: "asc" }, { name: "asc" }],
      include: {
        _count: {
          select: { books: { where: { status: "PUBLISHED", deletedAt: null } } },
        },
      },
    });
  } catch {
    categories = [];
  }

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14">
      <div className="max-w-2xl mb-12">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#A77CC3] mb-2">
          Catalogue éditorial
        </p>
        <h1 className="font-editorial text-4xl sm:text-5xl font-bold text-[#24212B] mb-3">
          Nos collections
        </h1>
        <p className="text-base text-[#5F596E]">
          Chaque collection réunit des œuvres choisies pour éveiller la curiosité, approfondir les connaissances et célébrer le plaisir de lire.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {categories.map((cat) => (
          <Link
            key={cat.id}
            href={`/boutique?category=${encodeURIComponent(cat.slug)}`}
            className="group rounded-3xl bg-white border border-[#A77CC3]/18 p-7 shadow-xs hover:shadow-[0_20px_48px_-16px_rgba(167,124,195,0.28)] transition-all flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-5">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#E6A6C8]/35 to-[#B9A1E6]/40 flex items-center justify-center text-[#A77CC3]">
                  <Compass className="w-6 h-6" />
                </div>
                <span className="rounded-full bg-[#F5F4F8] px-3.5 py-1 text-xs font-semibold text-[#5F596E]">
                  {cat._count.books} ouvrage{cat._count.books > 1 ? "s" : ""}
                </span>
              </div>
              <h2 className="font-editorial text-2xl font-bold text-[#24212B] group-hover:text-[#A77CC3] transition-colors mb-2">
                {cat.name}
              </h2>
              <p className="text-sm text-[#5F596E] leading-relaxed">
                {cat.description || "Découvrez les titres disponibles dans cette collection."}
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-[#A77CC3]/12 inline-flex items-center gap-1.5 text-sm font-semibold text-[#A77CC3]">
              Explorer la collection <ArrowRight className="w-4 h-4" />
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
