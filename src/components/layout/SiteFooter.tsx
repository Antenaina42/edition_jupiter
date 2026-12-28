"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Mail, MapPin, Phone, Sparkles } from "lucide-react";
import type { SiteSettingsBundle } from "@/lib/settings";
import { useStore } from "@/components/providers/StoreProvider";
import { PaymentMethodLogo } from "@/components/payments/PaymentMethodLogo";

interface SiteFooterProps {
  settings: SiteSettingsBundle;
}

export function SiteFooter({ settings }: SiteFooterProps) {
  const pathname = usePathname();
  const { triggerIntroReplay } = useStore();

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  return (
    <footer className="relative bg-gradient-to-b from-white via-[#FAF7FE] to-[#F3ECFA] border-t border-[#A77CC3]/16 text-[#1C1824] no-print">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-16 pb-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-[#A77CC3]/14">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-5">
            <Link href="/" className="inline-flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-white border border-[#A77CC3]/20 flex items-center justify-center shadow-xs">
                <Image
                  src={settings.logoUrl || "/images/jupiter-monogram.png"}
                  alt={settings.shopName}
                  width={36}
                  height={36}
                  className="object-contain"
                />
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-[0.24em] text-[#625B70] font-semibold">
                  Maison d&apos;édition
                </p>
                <p className="font-editorial text-2xl font-bold jupiter-gradient-text leading-none">
                  JUPITER
                </p>
              </div>
            </Link>
            <p className="text-sm text-[#625B70] leading-relaxed max-w-sm">
              <span className="font-editorial italic text-[#1C1824]">
                « {settings.tagline} »
              </span>{" "}
              — {settings.motto}
            </p>
            <button
              type="button"
              onClick={() => {
                window.scrollTo({ top: 0, behavior: "smooth" });
                triggerIntroReplay();
              }}
              className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-semibold text-[#6D478E] border border-[#A77CC3]/25 shadow-2xs hover:bg-[#FAF6FE] transition cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Revoir l&apos;introduction 3D
            </button>
          </div>

          {/* Navigation */}
          <div className="lg:col-span-2">
            <h3 className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#1C1824] mb-4">
              Explorer
            </h3>
            <ul className="space-y-2.5 text-sm text-[#625B70]">
              <li>
                <Link href="/boutique" className="hover:text-[#6D478E] transition">
                  Boutique
                </Link>
              </li>
              <li>
                <Link href="/collections" className="hover:text-[#6D478E] transition">
                  Nos collections
                </Link>
              </li>
              <li>
                <Link href="/a-propos" className="hover:text-[#6D478E] transition">
                  À propos
                </Link>
              </li>
              <li>
                <Link href="/compte" className="hover:text-[#6D478E] transition">
                  Espace client
                </Link>
              </li>
              <li>
                <Link href="/faq" className="hover:text-[#6D478E] transition">
                  FAQ
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-[#6D478E] transition">
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact & Social */}
          <div className="lg:col-span-3">
            <h3 className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#1C1824] mb-4">
              Coordonnées
            </h3>
            <ul className="space-y-3 text-sm text-[#625B70]">
              <li className="flex items-start gap-2.5">
                <Mail className="w-4 h-4 text-[#8B61B0] shrink-0 mt-0.5" />
                <a
                  href={`mailto:${settings.email}`}
                  className="hover:text-[#6D478E] break-all"
                >
                  {settings.email}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <Phone className="w-4 h-4 text-[#8B61B0] shrink-0 mt-0.5" />
                <span>
                  {settings.phonePrimary} / {settings.phoneSecondary}
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#8B61B0] shrink-0 mt-0.5" />
                <span>{settings.address}</span>
              </li>
            </ul>

            <div className="mt-4 pt-4 border-t border-[#A77CC3]/14 space-y-1 text-xs text-[#625B70]">
              <p>
                <span className="font-semibold text-[#1C1824]">Facebook :</span>{" "}
                {settings.facebook}
              </p>
              <p>
                <span className="font-semibold text-[#1C1824]">TikTok :</span>{" "}
                {settings.tiktok}
              </p>
              <p>
                <span className="font-semibold text-[#1C1824]">Instagram :</span>{" "}
                {settings.instagram}
              </p>
            </div>
          </div>

          {/* Payments & Legal */}
          <div className="lg:col-span-3">
            <h3 className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#1C1824] mb-4">
              Paiements sécurisés
            </h3>
            <div className="flex flex-wrap items-center gap-2 mb-5">
              {[
                { method: "MVOLA", label: "MVola" },
                { method: "ORANGE_MONEY", label: "Orange Money" },
                { method: "AIRTEL_MONEY", label: "Airtel Money" },
                { method: "CARD_HOSTED", label: "Visa / MasterCard (Papi)" },
              ].map((pm) => (
                <PaymentMethodLogo
                  key={pm.method}
                  method={pm.method}
                  size="sm"
                />
              ))}
            </div>

            <ul className="space-y-2 text-xs text-[#625B70]">
              <li>
                <Link href="/mentions-legales" className="hover:text-[#6D478E]">
                  Mentions légales
                </Link>
              </li>
              <li>
                <Link href="/confidentialite" className="hover:text-[#6D478E]">
                  Politique de confidentialité
                </Link>
              </li>
              <li>
                <Link href="/cgv" className="hover:text-[#6D478E]">
                  Conditions générales de vente
                </Link>
              </li>
              <li>
                <Link href="/livraison" className="hover:text-[#6D478E]">
                  Politique de livraison
                </Link>
              </li>
              <li>
                <Link href="/retours" className="hover:text-[#6D478E]">
                  Politique de retour et remboursement
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-7 flex flex-col md:flex-row items-center justify-between gap-3 text-xs text-[#625B70]">
          <p>
            © {new Date().getFullYear()} {settings.shopName}. Tous droits réservés.
          </p>
          <p className="font-medium text-center">
            Madagascar · Librairie en ligne 3D &amp; Maison d&apos;édition généraliste
          </p>
          <p>
            Créé par{" "}
            <a
              href="https://m-itlevelup.com"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[#6D478E] hover:text-[#4D2E6A] underline underline-offset-4 decoration-[#A77CC3]/45 hover:decoration-[#6D478E] transition"
            >
              M IT LevelUp
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
