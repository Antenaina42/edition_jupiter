import React from "react";
import type { Metadata } from "next";
import { getSiteSettings } from "@/lib/settings";
import { LegalDocumentView } from "@/components/layout/LegalDocumentView";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Politique de confidentialité" };

export default async function ConfidentialitePage() {
  const settings = await getSiteSettings();
  return (
    <LegalDocumentView
      eyebrow="Protection des données"
      title="Politique de confidentialité"
      content={settings.privacyPolicy}
    />
  );
}
