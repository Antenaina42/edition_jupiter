import React from "react";
import type { Metadata } from "next";
import { getSiteSettings } from "@/lib/settings";
import { LegalDocumentView } from "@/components/layout/LegalDocumentView";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Mentions légales" };

export default async function MentionsLegalesPage() {
  const settings = await getSiteSettings();
  return (
    <LegalDocumentView
      eyebrow="Informations réglementaires"
      title="Mentions légales"
      content={settings.legalNotice}
    />
  );
}
