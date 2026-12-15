"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  BookOpen,
  Check,
  FileText,
  Heart,
  Minus,
  Plus,
  ShoppingBag,
  Sparkles,
} from "lucide-react";
import {
  formatMGA,
  getAvailableBookQuantity,
  isCompactDemoCover,
} from "@/lib/constants";
import { useStore } from "@/components/providers/StoreProvider";

interface BookDetailProps {
  book: {
    id: string;
    slug: string;
    title: string;
    subtitle: string | null;
    publisher: string;
    isbn: string | null;
    language: string;
    pages: number | null;
    format: string | null;
    publishedDate: string | null;
    shortDescription: string | null;
    description: string | null;
    priceMinor: number | null;
    promoPriceMinor: number | null;
    manageStock?: boolean;
    stockQty: number;
    reservedQty: number;
    coverImageUrl: string;
    previewPdfUrl: string | null;
    isDemo: boolean;
    priceVerified: boolean;
    author: { id: string; name: string; slug: string };
    category: { id: string; name: string; slug: string };
    images: { id: string; imageUrl: string; altText: string | null }[];
  };
  initialFavorited: boolean;
}

export function BookDetailClient({ book, initialFavorited }: BookDetailProps) {
  const router = useRouter();
  const { user, addToCart } = useStore();
  const [selectedImage, setSelectedImage] = useState(book.coverImageUrl);
  const [qty, setQty] = useState(1);
  const [favorited, setFavorited] = useState(initialFavorited);
  const [favMsg, setFavMsg] = useState("");

  const managesStock = Boolean(book.manageStock);
  const availableQty = getAvailableBookQuantity(book);
  const effectivePrice =
    book.promoPriceMinor &&
    book.priceMinor &&
    book.promoPriceMinor < book.priceMinor
      ? book.promoPriceMinor
      : book.priceMinor;
  const hasPromo = Boolean(
    book.promoPriceMinor &&
      book.priceMinor &&
      book.promoPriceMinor < book.priceMinor
  );
  const canBuy =
    effectivePrice !== null && effectivePrice > 0 && availableQty > 0;
  const isCompactReferenceCover = isCompactDemoCover(selectedImage, book.isDemo);

  const gallery = [
    { id: "cover", imageUrl: book.coverImageUrl, altText: book.title },
    ...book.images,
  ];

  const handleToggleFavorite = async () => {
    if (!user) {
      router.push(`/connexion?next=/livres/${encodeURIComponent(book.slug)}`);
      return;
    }
    try {
      const res = await fetch("/api/account/favorites", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bookId: book.id }),
      });
      if (res.ok) {
        const data = (await res.json()) as { favorited: boolean };
        setFavorited(data.favorited);
        setFavMsg(
          data.favorited ? "Ajouté à vos favoris" : "Retiré de vos favoris"
        );
        setTimeout(() => setFavMsg(""), 2500);
      }
    } catch {
      // ignore
    }
  };

  const handleBuyNow = () => {
    if (!canBuy || effectivePrice === null) return;
    addToCart(
      {
        bookId: book.id,
        slug: book.slug,
        title: book.title,
        authorName: book.author.name,
        coverImageUrl: book.coverImageUrl,
        priceMinor: effectivePrice,
        originalPriceMinor: book.priceMinor,
        availableQty,
      },
      qty
    );
    router.push("/commande");
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
      {/* Left: Cover & Gallery */}
      <div className="lg:col-span-5 space-y-4">
        <div
          className={`relative aspect-[3/4] w-full rounded-3xl overflow-hidden border border-[#A77CC3]/20 shadow-[0_24px_60px_-20px_rgba(36,33,43,0.18)] ${
            isCompactReferenceCover
              ? "bg-gradient-to-b from-[#FAF9FD] via-[#F5F4F8] to-[#EAE5F5] flex flex-col items-center justify-center p-8"
              : "bg-[#F5F4F8]"
          }`}
        >
          {isCompactReferenceCover ? (
            <div className="flex flex-col items-center">
              <div className="relative w-[210px] h-[294px] rounded-[6px] overflow-hidden shadow-[0_22px_38px_-10px_rgba(36,33,43,0.36)] border border-white/85 bg-white">
                <Image
                  src={selectedImage}
                  alt={book.title}
                  fill
                  priority
                  unoptimized
                  sizes="220px"
                  className="object-cover"
                />
              </div>
              <div className="w-[248px] h-3 rounded-full jupiter-marble-shelf mt-1" />
              <p className="mt-5 text-[11px] text-center text-[#5F596E] max-w-[260px]">
                Visuel issu de <code>Bannier.jpeg</code> — Couverture HD importable depuis <code>/admin/livres</code>.
              </p>
            </div>
          ) : (
            <Image
              src={selectedImage}
              alt={book.title}
              fill
              priority
              unoptimized
              sizes="(max-width: 1024px) 100vw, 42vw"
              className="object-cover"
            />
          )}
        </div>

        {gallery.length > 1 && (
          <div className="flex items-center gap-3 overflow-x-auto pb-1">
            {gallery.map((img) => (
              <button
                key={img.id}
                type="button"
                onClick={() => setSelectedImage(img.imageUrl)}
                className={`relative w-18 aspect-[3/4] rounded-xl overflow-hidden border-2 transition cursor-pointer shrink-0 ${
                  selectedImage === img.imageUrl
                    ? "border-[#A77CC3] shadow-md"
                    : "border-transparent opacity-75 hover:opacity-100"
                }`}
              >
                <Image
                  src={img.imageUrl}
                  alt={img.altText || book.title}
                  fill
                  sizes="80px"
                  className="object-cover"
                />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Right: Editorial Details & Purchase */}
      <div className="lg:col-span-7 space-y-6">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={`/boutique?category=${encodeURIComponent(book.category.slug)}`}
              className="rounded-full bg-[#F5F4F8] px-3.5 py-1 text-xs font-semibold text-[#A77CC3] hover:bg-[#EAE5F5]"
            >
              {book.category.name}
            </Link>
            {hasPromo && (
              <span className="rounded-full bg-[#E6A6C8] px-3.5 py-1 text-xs font-bold text-[#24212B]">
                Promotion
              </span>
            )}
            {book.isDemo && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#FAF9FD] border border-[#B9A1E6]/40 px-3.5 py-1 text-xs font-medium text-[#5F596E]">
                <Sparkles className="w-3.5 h-3.5 text-[#A77CC3]" />
                Catalogue de démonstration
              </span>
            )}
          </div>

          <h1 className="font-editorial text-3xl sm:text-4xl lg:text-[2.6rem] font-bold text-[#24212B] leading-tight">
            {book.title}
          </h1>
          {book.subtitle && (
            <p className="text-base text-[#5F596E]">{book.subtitle}</p>
          )}
          <p className="text-base text-[#5F596E]">
            Par{" "}
            <span className="font-semibold text-[#24212B]">
              {book.author.name}
            </span>
          </p>
        </div>

        {/* Price & Stock Box */}
        <div className="rounded-2xl bg-[#FAF9FD] border border-[#A77CC3]/18 p-6 space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-4">
            <div>
              {effectivePrice !== null ? (
                <div className="flex items-baseline gap-3">
                  <span className="text-3xl font-bold text-[#24212B]">
                    {formatMGA(effectivePrice)}
                  </span>
                  {hasPromo && book.priceMinor && (
                    <span className="text-base line-through text-[#5F596E]">
                      {formatMGA(book.priceMinor)}
                    </span>
                  )}
                </div>
              ) : (
                <div className="space-y-1">
                  <span className="text-lg font-bold text-[#24212B]">
                    Tarif officiel à confirmer
                  </span>
                  <p className="text-xs text-[#5F596E]">
                    Cet ouvrage issu du visuel de référence Jupiter attend la saisie de son tarif officiel et ISBN dans le back-office.
                  </p>
                </div>
              )}
            </div>

            <div className="text-sm font-semibold">
              {!managesStock ? (
                <span className="inline-flex items-center gap-1.5 text-emerald-700">
                  <Check className="w-4 h-4" /> Disponible — Imprimé &amp; façonné à la commande
                </span>
              ) : availableQty > 0 ? (
                <span className="inline-flex items-center gap-1.5 text-emerald-700">
                  <Check className="w-4 h-4" /> En stock ({availableQty} disponible
                  {availableQty > 1 ? "s" : ""})
                </span>
              ) : (
                <span className="text-rose-600">Épuisé pour le moment</span>
              )}
            </div>
          </div>

          {/* Purchase Actions */}
          <div className="flex flex-wrap items-center gap-3 pt-2">
            {canBuy && (
              <>
                <div className="inline-flex items-center rounded-full bg-white border border-[#A77CC3]/25 px-1 py-1">
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    className="p-2 text-[#5F596E] hover:text-[#24212B] cursor-pointer"
                    aria-label="Réduire la quantité"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="px-3 text-sm font-bold tabular-nums">
                    {qty}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setQty((q) => Math.min(availableQty, q + 1))
                    }
                    className="p-2 text-[#5F596E] hover:text-[#24212B] cursor-pointer"
                    aria-label="Augmenter la quantité"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    addToCart(
                      {
                        bookId: book.id,
                        slug: book.slug,
                        title: book.title,
                        authorName: book.author.name,
                        coverImageUrl: book.coverImageUrl,
                        priceMinor: effectivePrice!,
                        originalPriceMinor: book.priceMinor,
                        availableQty,
                      },
                      qty
                    )
                  }
                  className="inline-flex items-center gap-2 rounded-full bg-white border border-[#A77CC3] px-6 py-3 text-sm font-semibold text-[#A77CC3] hover:bg-[#F5F4F8] transition cursor-pointer"
                >
                  <ShoppingBag className="w-4 h-4" />
                  Ajouter au panier
                </button>

                <button
                  type="button"
                  onClick={handleBuyNow}
                  className="inline-flex items-center gap-2 rounded-full jupiter-gradient-bg px-7 py-3 text-sm font-semibold text-white shadow-md hover:opacity-95 transition cursor-pointer"
                >
                  Acheter maintenant
                  <ArrowRight className="w-4 h-4" />
                </button>
              </>
            )}

            <button
              type="button"
              onClick={handleToggleFavorite}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-3 text-sm font-medium border transition cursor-pointer ${
                favorited
                  ? "bg-[#E6A6C8]/25 border-[#E6A6C8] text-[#24212B]"
                  : "bg-white border-[#A77CC3]/25 text-[#5F596E] hover:text-[#24212B]"
              }`}
            >
              <Heart
                className={`w-4 h-4 ${
                  favorited ? "fill-[#A77CC3] text-[#A77CC3]" : ""
                }`}
              />
              {favorited ? "Dans mes favoris" : "Ajouter aux favoris"}
            </button>
          </div>
          {favMsg && (
            <p className="text-xs font-medium text-[#A77CC3]">{favMsg}</p>
          )}
        </div>

        {/* Description éditoriale */}
        <div className="space-y-3">
          <h2 className="font-editorial text-xl font-bold text-[#24212B] flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-[#A77CC3]" />
            Présentation éditoriale
          </h2>
          <p className="text-sm sm:text-base text-[#5F596E] leading-relaxed whitespace-pre-line">
            {book.description ||
              book.shortDescription ||
              "Description éditoriale à venir."}
          </p>
        </div>

        {book.previewPdfUrl && (
          <div className="rounded-2xl bg-[#FAF9FD] border border-[#A77CC3]/20 p-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <FileText className="w-5 h-5 text-[#A77CC3]" />
              <div>
                <p className="text-sm font-semibold text-[#24212B]">
                  Aperçu PDF disponible
                </p>
                <p className="text-xs text-[#5F596E]">
                  Consultez un extrait de cet ouvrage avant votre achat.
                </p>
              </div>
            </div>
            <a
              href={book.previewPdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full bg-white border border-[#A77CC3]/30 px-4 py-2 text-xs font-semibold text-[#24212B] hover:bg-[#F5F4F8]"
            >
              Lire l&apos;extrait
            </a>
          </div>
        )}

        {/* Bibliographic Characteristics */}
        <div className="rounded-2xl border border-[#A77CC3]/16 overflow-hidden">
          <div className="bg-[#FAF9FD] px-5 py-3 border-b border-[#A77CC3]/14">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#24212B]">
              Caractéristiques bibliographiques
            </h3>
          </div>
          <dl className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:gap-px bg-[#A77CC3]/10 text-sm">
            {[
              { label: "Éditeur", value: book.publisher },
              {
                label: "ISBN",
                value:
                  book.isbn ||
                  (book.isDemo
                    ? "Non renseigné (catalogue démo)"
                    : "Non communiqué"),
              },
              { label: "Langue", value: book.language },
              { label: "Collection", value: book.category.name },
              {
                label: "Date de publication",
                value: book.publishedDate
                  ? new Date(book.publishedDate).toLocaleDateString("fr-FR")
                  : "À préciser",
              },
              {
                label: "Nombre de pages",
                value: book.pages ? `${book.pages} pages` : "À préciser",
              },
              { label: "Format", value: book.format || "Broché" },
            ].map((row) => (
              <div
                key={row.label}
                className="bg-white px-5 py-3 flex justify-between gap-4"
              >
                <dt className="text-[#5F596E]">{row.label}</dt>
                <dd className="font-semibold text-[#24212B] text-right">
                  {row.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </div>
  );
}
