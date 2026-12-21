import React from "react";
import type { Metadata } from "next";
import { Mail, MapPin, Phone, Sparkles } from "lucide-react";
import { getSiteSettings } from "@/lib/settings";
import { ContactForm } from "@/components/contact/ContactForm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Contactez Maison d'Édition Jupiter à Madagascar : commandes, partenariats, manuscrits et service client.",
};

export default async function ContactPage() {
  const settings = await getSiteSettings();

  return (
    <div className="relative overflow-x-clip">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[820px] h-[340px] rounded-full blur-3xl opacity-55"
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(230,166,200,0.3), rgba(185,161,230,0.28) 55%, transparent 75%)",
        }}
      />

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
        <div className="max-w-2xl mb-12">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/90 border border-[#A77CC3]/25 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.2em] text-[#8B61B0] shadow-2xs mb-4">
            <Sparkles className="w-3.5 h-3.5 text-[#A77CC3]" />
            Parlons de vos lectures
          </span>
          <h1 className="font-editorial text-4xl sm:text-5xl font-bold text-[#1C1824] tracking-tight mb-3">
            Contacter{" "}
            <span className="jupiter-gradient-text italic font-semibold">
              Jupiter
            </span>
          </h1>
          <p className="text-base text-[#625B70] leading-relaxed">
            Une question sur une commande, un ouvrage ou un projet éditorial ?
            Notre équipe vous répond avec attention.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          <div className="lg:col-span-5 space-y-4">
            <div className="rounded-[28px] jupiter-glass-card p-6 sm:p-7 space-y-6">
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-2xl bg-[#F5F0FC] border border-[#A77CC3]/20 flex items-center justify-center text-[#8B61B0] shrink-0">
                  <Mail className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#8B61B0]">
                    Email
                  </p>
                  <a
                    href={`mailto:${settings.email}`}
                    className="text-sm font-semibold text-[#1C1824] hover:text-[#6D478E] transition break-all"
                  >
                    {settings.email}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-2xl bg-[#F5F0FC] border border-[#A77CC3]/20 flex items-center justify-center text-[#8B61B0] shrink-0">
                  <Phone className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#8B61B0]">
                    Téléphones
                  </p>
                  <p className="text-sm font-semibold text-[#1C1824]">
                    {settings.phonePrimary}
                  </p>
                  <p className="text-sm font-semibold text-[#1C1824]">
                    {settings.phoneSecondary}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-2xl bg-[#F5F0FC] border border-[#A77CC3]/20 flex items-center justify-center text-[#8B61B0] shrink-0">
                  <MapPin className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#8B61B0]">
                    Adresse
                  </p>
                  <p className="text-sm font-semibold text-[#1C1824]">
                    {settings.address}
                  </p>
                </div>
              </div>

              <div className="pt-5 border-t border-[#A77CC3]/14 text-xs text-[#625B70] space-y-1.5">
                <p>
                  <strong className="text-[#1C1824]">Facebook :</strong>{" "}
                  {settings.facebook}
                </p>
                <p>
                  <strong className="text-[#1C1824]">TikTok :</strong>{" "}
                  {settings.tiktok}
                </p>
                <p>
                  <strong className="text-[#1C1824]">Instagram :</strong>{" "}
                  {settings.instagram}
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <ContactForm />
          </div>
        </div>
      </div>
    </div>
  );
}
