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
    <footer className="bg-[#F5F4F8] border-t border-[#A77CC3]/15 text-[#24212B] no-print">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand Column */}
          <div className="space-y-4">
            <Link href="/" className="inline-flex items-center gap-3">
              <Image
                src={settings.logoUrl || "/images/jupiter-monogram.png"}
                alt={settings.shopName}
                width={42}
                height={42}
                className="object-contain"
              />
              <div>
                <p className="text-[10px] uppercase tracking-[0.2em] text-[#5F596E]">
                  Maison d&apos;édition
                </p>
                <p className="font-editorial text-xl font-bold jupiter-gradient-text">
                  JUPITER
                </p>
              </div>
            </Link>
            <p className="text-sm text-[#5F596E] leading-relaxed">
              {settings.tagline} — {settings.motto}
            </p>
            <button
              type="button"
              onClick={() => {
                window.scrollTo({ top: 0, behavior: "smooth" });
                triggerIntroReplay();
              }}
              className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-xs font-medium text-[#A77CC3] border border-[#A77CC3]/25 hover:bg-[#FAF9FD] transition cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Revoir l&apos;animation d&apos;intro
            </button>
          </div>

          {/* Navigation & Collections */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#24212B] mb-4">
              Explorer
            </h3>
            <ul className="space-y-2.5 text-sm text-[#5F596E]">
              <li>
                <Link href="/boutique" className="hover:text-[#A77CC3] transition">
                  Catalogue des livres
                </Link>
              </li>
              <li>
                <Link href="/collections" className="hover:text-[#A77CC3] transition">
                  Nos collections
                </Link>
              </li>
              <li>
                <Link href="/a-propos" className="hover:text-[#A77CC3] transition">
                  À propos de Jupiter
                </Link>
              </li>
              <li>
                <Link href="/compte" className="hover:text-[#A77CC3] transition">
                  Mon espace client
                </Link>
              </li>
              <li>
                <Link href="/faq" className="hover:text-[#A77CC3] transition">
                  Questions fréquentes (FAQ)
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-[#A77CC3] transition">
                  Nous contacter
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact & Social */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#24212B] mb-4">
              Coordonnées
            </h3>
            <ul className="space-y-3 text-sm text-[#5F596E]">
              <li className="flex items-start gap-2.5">
                <Mail className="w-4 h-4 text-[#A77CC3] shrink-0 mt-0.5" />
                <a
                  href={`mailto:${settings.email}`}
                  className="hover:text-[#A77CC3] break-all"
                >
                  {settings.email}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <Phone className="w-4 h-4 text-[#A77CC3] shrink-0 mt-0.5" />
                <span>
                  {settings.phonePrimary} / {settings.phoneSecondary}
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#A77CC3] shrink-0 mt-0.5" />
                <span>{settings.address}</span>
              </li>
            </ul>

            <div className="mt-4 pt-4 border-t border-[#A77CC3]/15 space-y-1 text-xs text-[#5F596E]">
              <p>
                <span className="font-semibold text-[#24212B]">Facebook :</span>{" "}
                {settings.facebook}
              </p>
              <p>
                <span className="font-semibold text-[#24212B]">TikTok :</span>{" "}
                {settings.tiktok}
              </p>
              <p>
                <span className="font-semibold text-[#24212B]">Instagram :</span>{" "}
                {settings.instagram}
              </p>
            </div>
          </div>

          {/* Payments & Legal */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#24212B] mb-4">
              Paiements & Informations légales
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

            <ul className="space-y-2 text-xs text-[#5F596E]">
              <li>
                <Link href="/mentions-legales" className="hover:text-[#A77CC3]">
                  Mentions légales
                </Link>
              </li>
              <li>
                <Link href="/confidentialite" className="hover:text-[#A77CC3]">
                  Politique de confidentialité
                </Link>
              </li>
              <li>
                <Link href="/cgv" className="hover:text-[#A77CC3]">
                  Conditions générales de vente
                </Link>
              </li>
              <li>
                <Link href="/livraison" className="hover:text-[#A77CC3]">
                  Politique de livraison
                </Link>
              </li>
              <li>
                <Link href="/retours" className="hover:text-[#A77CC3]">
                  Politique de retour et remboursement
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-[#A77CC3]/15 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#5F596E]">
          <p>
            © {new Date().getFullYear()} {settings.shopName}. Tous droits réservés.
          </p>
          <p>Madagascar — Librairie en ligne & Maison d&apos;édition généraliste</p>
        </div>
      </div>
    </footer>
  );
}
