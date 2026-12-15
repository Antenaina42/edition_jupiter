import React from "react";
import type { Metadata } from "next";
import { getSiteSettings } from "@/lib/settings";
import { LegalDocumentView } from "@/components/layout/LegalDocumentView";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Conditions générales de vente" };

export default async function CgvPage() {
  const settings = await getSiteSettings();
  return (
    <LegalDocumentView
      eyebrow="Cadre commercial"
      title="Conditions générales de vente (CGV)"
      content={settings.termsOfSale}
    />
  );
}
