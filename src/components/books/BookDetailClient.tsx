"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  BookOpen,
  Box,
  Check,
  FileText,
  Heart,
  Image as ImageIcon,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Truck,
} from "lucide-react";
import {
  formatMGA,
  getAvailableBookQuantity,
  isCompactDemoCover,
} from "@/lib/constants";
import { useStore } from "@/components/providers/StoreProvider";
import { Book3DViewer } from "@/components/three/Book3DViewer";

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
  const [stageMode, setStageMode] = useState<"3d" | "2d">("3d");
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
  const isCompactReferenceCover = isCompactDemoCover(
    selectedImage,
    book.isDemo
  );
  const isSecondarySpread = selectedImage !== book.coverImageUrl;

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
      {/* Left: Interactive 3D Book Studio + 2D HD / Spread Gallery */}
      <div className="lg:col-span-5 lg:sticky lg:top-28 space-y-4">
        <div className="relative rounded-[32px] jupiter-glass-card p-3 sm:p-4 shadow-[0_32px_70px_-28px_rgba(109,71,142,0.28)]">
          {/* Top Stage Mode Switcher */}
          <div className="flex items-center justify-between gap-2 pb-3 px-1">
            <div className="inline-flex items-center rounded-full bg-[#F5F1FC] border border-[#A77CC3]/20 p-1">
              <button
                type="button"
                onClick={() => setStageMode("3d")}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  stageMode === "3d"
                    ? "jupiter-gradient-bg text-white shadow-xs"
                    : "text-[#625B70] hover:text-[#1C1824]"
                }`}
              >
                <Box className="w-3.5 h-3.5" />
                Vue 3D 360°
              </button>
              <button
                type="button"
                onClick={() => setStageMode("2d")}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  stageMode === "2d"
                    ? "jupiter-gradient-bg text-white shadow-xs"
                    : "text-[#625B70] hover:text-[#1C1824]"
                }`}
              >
                <ImageIcon className="w-3.5 h-3.5" />
                Vue 2D HD
              </button>
            </div>

            <span className="hidden sm:inline-flex items-center gap-1.5 text-[11px] font-medium text-[#8B61B0]">
              <Sparkles className="w-3.5 h-3.5" />
              {stageMode === "3d" ? "Objet interactif" : "Haute définition"}
            </span>
          </div>

          {/* Main Visual Stage */}
          <div
            className={`relative aspect-[4/4.85] w-full rounded-[24px] overflow-hidden border border-[#A77CC3]/18 ${
              stageMode === "3d" || isCompactReferenceCover || isSecondarySpread
                ? "jupiter-studio-stage"
                : "bg-[#F6F2FB]"
            }`}
          >
            {stageMode === "3d" ? (
              <Book3DViewer
                coverImageUrl={book.coverImageUrl}
                title={book.title}
                authorName={book.author.name}
                categoryName={book.category.name}
              />
            ) : isCompactReferenceCover ? (
              <div className="h-full w-full flex flex-col items-center justify-center p-8">
                <div className="relative w-[210px] h-[294px] rounded-[6px] overflow-hidden shadow-[0_22px_38px_-10px_rgba(36,33,43,0.34)] border border-white/85 bg-white">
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
                <div className="w-[248px] h-3 rounded-full jupiter-marble-shelf mt-2" />
                <p className="mt-5 text-[11px] text-center text-[#625B70] max-w-[260px]">
                  Visuel issu de <code>Bannier.jpeg</code> — Couverture HD
                  importable depuis <code>/admin/livres</code>.
                </p>
              </div>
            ) : isSecondarySpread ? (
              <div className="h-full w-full flex flex-col items-center justify-center p-5">
                <div className="relative w-full h-full">
                  <Image
                    src={selectedImage}
                    alt={`${book.title} — vue complémentaire`}
                    fill
                    priority
                    unoptimized
                    sizes="(max-width: 1024px) 100vw, 42vw"
                    className="object-contain drop-shadow-[0_18px_30px_rgba(44,28,70,0.22)]"
                  />
                </div>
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
        </div>

        {/* Thumbnails Strip: 3D shortcut + all gallery images */}
        <div className="flex items-center gap-3 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setStageMode("3d")}
            className={`relative w-18 aspect-[3/4] rounded-2xl border-2 transition cursor-pointer shrink-0 flex flex-col items-center justify-center gap-1 jupiter-studio-stage ${
              stageMode === "3d"
                ? "border-[#A77CC3] shadow-[0_10px_22px_-10px_rgba(152,107,189,0.75)]"
                : "border-[#A77CC3]/20 opacity-80 hover:opacity-100"
            }`}
          >
            <Box className="w-5 h-5 text-[#6D478E]" />
            <span className="text-[10px] font-bold text-[#6D478E]">3D 360°</span>
          </button>

          {gallery.map((img, idx) => {
            const isSelected =
              stageMode === "2d" && selectedImage === img.imageUrl;
            return (
              <button
                key={img.id}
                type="button"
                onClick={() => {
                  setSelectedImage(img.imageUrl);
                  setStageMode("2d");
                }}
                className={`relative w-18 aspect-[3/4] rounded-2xl overflow-hidden border-2 transition cursor-pointer shrink-0 bg-[#F5F1FC] ${
                  isSelected
                    ? "border-[#A77CC3] shadow-[0_10px_22px_-10px_rgba(152,107,189,0.75)]"
                    : "border-transparent opacity-75 hover:opacity-100"
                }`}
                title={
                  idx === 0
                    ? "Couverture avant HD"
                    : img.altText || "Vue complémentaire"
                }
              >
                <Image
                  src={img.imageUrl}
                  alt={img.altText || book.title}
                  fill
                  unoptimized
                  sizes="80px"
                  className={idx === 0 ? "object-cover" : "object-contain p-1"}
                />
              </button>
            );
          })}
        </div>
      </div>

      {/* Right: Editorial Details & Purchase */}
      <div className="lg:col-span-7 space-y-6">
        <div className="space-y-3.5">
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={`/boutique?category=${encodeURIComponent(
                book.category.slug
              )}`}
              className="rounded-full bg-[#F5F0FC] border border-[#A77CC3]/25 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#6D478E] hover:bg-[#ECE2FA] transition"
            >
              {book.category.name}
            </Link>
            {hasPromo && (
              <span className="rounded-full bg-[#E6A6C8] px-3.5 py-1 text-xs font-bold text-[#1C1824]">
                Promotion
              </span>
            )}
            {book.isDemo && (
              <span className="inline-flex items-center gap-1 rounded-full bg-white border border-[#B9A1E6]/40 px-3.5 py-1 text-xs font-medium text-[#625B70]">
                <Sparkles className="w-3.5 h-3.5 text-[#A77CC3]" />
                Catalogue de démonstration
              </span>
            )}
          </div>

          <h1 className="font-editorial text-3xl sm:text-4xl lg:text-[2.85rem] font-bold text-[#1C1824] leading-[1.1] tracking-tight">
            {book.title}
          </h1>
          {book.subtitle && (
            <p className="text-base text-[#625B70] leading-relaxed">
              {book.subtitle}
            </p>
          )}
          <p className="text-base text-[#625B70]">
            Écrit par{" "}
            <span className="font-semibold text-[#1C1824]">
              {book.author.name}
            </span>
          </p>
        </div>

        {/* Price & Stock Frosted Box */}
        <div className="rounded-[28px] jupiter-glass-card p-6 sm:p-7 space-y-5">
          <div className="flex flex-wrap items-baseline justify-between gap-4">
            <div>
              {effectivePrice !== null ? (
                <div className="flex items-baseline gap-3">
                  <span className="text-3xl sm:text-4xl font-bold text-[#1C1824] tabular-nums">
                    {formatMGA(effectivePrice)}
                  </span>
                  {hasPromo && book.priceMinor && (
                    <span className="text-base line-through text-[#625B70]/70 tabular-nums">
                      {formatMGA(book.priceMinor)}
                    </span>
                  )}
                </div>
              ) : (
                <div className="space-y-1">
                  <span className="text-lg font-bold text-[#1C1824]">
                    Tarif officiel à confirmer
                  </span>
                  <p className="text-xs text-[#625B70]">
                    Cet ouvrage issu du visuel de référence Jupiter attend la
                    saisie de son tarif officiel et ISBN dans le back-office.
                  </p>
                </div>
              )}
            </div>

            <div className="text-xs sm:text-sm font-semibold">
              {!managesStock ? (
                <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 border border-emerald-200/80 px-3.5 py-1.5 text-emerald-700">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  Disponible — Imprimé &amp; façonné à la commande
                </span>
              ) : availableQty > 0 ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200/80 px-3.5 py-1.5 text-emerald-700">
                  <Check className="w-4 h-4" /> En stock ({availableQty}{" "}
                  disponible{availableQty > 1 ? "s" : ""})
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 border border-rose-200 px-3.5 py-1.5 text-rose-600">
                  Épuisé pour le moment
                </span>
              )}
            </div>
          </div>

          {/* Purchase Actions */}
          <div className="flex flex-wrap items-center gap-3 pt-1">
            {canBuy && (
              <>
                <div className="inline-flex items-center rounded-full bg-white border border-[#A77CC3]/25 px-1.5 py-1 shadow-2xs">
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    className="p-2 rounded-full text-[#625B70] hover:bg-[#F5F0FC] hover:text-[#1C1824] transition cursor-pointer"
                    aria-label="Réduire la quantité"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="px-3.5 text-sm font-bold text-[#1C1824] tabular-nums">
                    {qty}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setQty((q) => Math.min(availableQty, q + 1))
                    }
                    className="p-2 rounded-full text-[#625B70] hover:bg-[#F5F0FC] hover:text-[#1C1824] transition cursor-pointer"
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
                  className="inline-flex items-center gap-2 rounded-full bg-white border border-[#A77CC3]/45 px-6 py-3 text-sm font-semibold text-[#6D478E] hover:bg-[#F6F1FC] transition cursor-pointer shadow-2xs"
                >
                  <ShoppingBag className="w-4 h-4" />
                  Ajouter au panier
                </button>

                <button
                  type="button"
                  onClick={handleBuyNow}
                  className="inline-flex items-center gap-2 rounded-full jupiter-gradient-bg px-7 py-3 text-sm font-semibold text-white shadow-[0_14px_30px_-10px_rgba(152,107,189,0.85)] hover:opacity-95 transition cursor-pointer"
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
                  ? "bg-[#E6A6C8]/25 border-[#E6A6C8] text-[#1C1824]"
                  : "bg-white border-[#A77CC3]/25 text-[#625B70] hover:text-[#1C1824] hover:border-[#A77CC3]/50"
              }`}
            >
              <Heart
                className={`w-4 h-4 ${
                  favorited ? "fill-[#A77CC3] text-[#A77CC3]" : ""
                }`}
              />
              {favorited ? "Dans mes favoris" : "Favoris"}
            </button>
          </div>

          {favMsg && (
            <p className="text-xs font-semibold text-[#8B61B0]">{favMsg}</p>
          )}

          {/* Reassurance Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4 border-t border-[#A77CC3]/14 text-xs text-[#625B70]">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-xl bg-[#F5F0FC] flex items-center justify-center text-[#8B61B0] shrink-0">
                <Truck className="w-4 h-4" />
              </span>
              <span>Livraison Antananarivo, provinces &amp; retrait boutique</span>
            </div>
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-xl bg-[#F5F0FC] flex items-center justify-center text-[#8B61B0] shrink-0">
                <ShieldCheck className="w-4 h-4" />
              </span>
              <span>
                Paiement sécurisé MVola, Orange Money, Airtel &amp; Visa
              </span>
            </div>
          </div>
        </div>

        {/* Description éditoriale */}
        <div className="rounded-[26px] bg-white/90 border border-[#A77CC3]/16 p-6 sm:p-7 space-y-3 shadow-2xs">
          <h2 className="font-editorial text-xl sm:text-2xl font-bold text-[#1C1824] flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-2xl bg-[#F5F0FC] flex items-center justify-center text-[#8B61B0]">
              <BookOpen className="w-4 h-4" />
            </span>
            Présentation éditoriale
          </h2>
          <p className="text-sm sm:text-base text-[#625B70] leading-relaxed whitespace-pre-line">
            {book.description ||
              book.shortDescription ||
              "Description éditoriale à venir."}
          </p>
        </div>

        {book.previewPdfUrl && (
          <div className="rounded-[24px] jupiter-glass-card p-5 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-2xl bg-[#F5F0FC] flex items-center justify-center text-[#8B61B0]">
                <FileText className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-[#1C1824]">
                  Aperçu PDF disponible
                </p>
                <p className="text-xs text-[#625B70]">
                  Consultez un extrait de cet ouvrage avant votre achat.
                </p>
              </div>
            </div>
            <a
              href={book.previewPdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full bg-white border border-[#A77CC3]/35 px-5 py-2.5 text-xs font-semibold text-[#6D478E] hover:bg-[#F5F0FC] transition"
            >
              Lire l&apos;extrait
            </a>
          </div>
        )}

        {/* Bibliographic Characteristics */}
        <div className="rounded-[26px] border border-[#A77CC3]/18 bg-white/95 overflow-hidden shadow-2xs">
          <div className="bg-gradient-to-r from-[#FAF7FE] to-[#FDF5FA] px-6 py-3.5 border-b border-[#A77CC3]/14">
            <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-[#6D478E]">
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
                className="bg-white px-6 py-3.5 flex justify-between gap-4"
              >
                <dt className="text-[#625B70]">{row.label}</dt>
                <dd className="font-semibold text-[#1C1824] text-right">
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
