import React from "react";
import type { Metadata } from "next";
import { getSiteSettings } from "@/lib/settings";
import { LegalDocumentView } from "@/components/layout/LegalDocumentView";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Politique de retour et remboursement" };

export default async function RetoursPage() {
  const settings = await getSiteSettings();
  return (
    <LegalDocumentView
      eyebrow="Garanties"
      title="Politique de retour et remboursement"
      content={settings.returnPolicy}
    />
  );
}
