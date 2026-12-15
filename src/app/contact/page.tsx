import React from "react";
import type { Metadata } from "next";
import { Mail, MapPin, Phone } from "lucide-react";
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
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-14">
      <div className="max-w-2xl mb-10">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#A77CC3] mb-2">
          Parlons de vos lectures
        </p>
        <h1 className="font-editorial text-4xl font-bold text-[#24212B] mb-3">
          Contacter Maison d&apos;Édition Jupiter
        </h1>
        <p className="text-base text-[#5F596E]">
          Une question sur une commande, un ouvrage ou un projet éditorial ? Notre équipe vous répond avec plaisir.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-5 space-y-5">
          <div className="rounded-3xl bg-[#FAF9FD] border border-[#A77CC3]/20 p-6 space-y-5">
            <div className="flex items-start gap-3">
              <Mail className="w-5 h-5 text-[#A77CC3] mt-0.5" />
              <div>
                <p className="text-xs font-bold uppercase text-[#5F596E]">Email</p>
                <a
                  href={`mailto:${settings.email}`}
                  className="text-sm font-semibold text-[#24212B] hover:text-[#A77CC3]"
                >
                  {settings.email}
                </a>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Phone className="w-5 h-5 text-[#A77CC3] mt-0.5" />
              <div>
                <p className="text-xs font-bold uppercase text-[#5F596E]">
                  Téléphones
                </p>
                <p className="text-sm font-semibold text-[#24212B]">
                  {settings.phonePrimary}
                </p>
                <p className="text-sm font-semibold text-[#24212B]">
                  {settings.phoneSecondary}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <MapPin className="w-5 h-5 text-[#A77CC3] mt-0.5" />
              <div>
                <p className="text-xs font-bold uppercase text-[#5F596E]">
                  Adresse
                </p>
                <p className="text-sm font-semibold text-[#24212B]">
                  {settings.address}
                </p>
              </div>
            </div>
            <div className="pt-4 border-t border-[#A77CC3]/15 text-xs text-[#5F596E] space-y-1">
              <p>
                <strong>Facebook :</strong> {settings.facebook}
              </p>
              <p>
                <strong>TikTok :</strong> {settings.tiktok}
              </p>
              <p>
                <strong>Instagram :</strong> {settings.instagram}
              </p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          <ContactForm />
        </div>
      </div>
    </div>
  );
}
