import React from "react";
import type { Metadata } from "next";
import { getSiteSettings } from "@/lib/settings";
import { LegalDocumentView } from "@/components/layout/LegalDocumentView";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Politique de livraison" };

export default async function LivraisonPage() {
  const settings = await getSiteSettings();
  return (
    <LegalDocumentView
      eyebrow="Expéditions & Retrait"
      title="Politique de livraison"
      content={settings.shippingPolicy}
    />
  );
}
