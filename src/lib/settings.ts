import { prisma } from "./prisma";
import { JUPITER_BRAND } from "./constants";

export interface SiteSettingsBundle {
  shopName: string;
  tagline: string;
  motto: string;
  logoUrl: string;
  faviconUrl: string;
  email: string;
  phonePrimary: string;
  phoneSecondary: string;
  address: string;
  facebook: string;
  tiktok: string;
  instagram: string;
  currency: string;
  defaultLanguage: string;
  heroTitle: string;
  heroDescription: string;
  heroBannerUrl: string;
  universeTitle: string;
  universeText: string;
  newsletterTitle: string;
  newsletterSubtitle: string;
  seoTitle: string;
  seoDescription: string;
  stockReservationMinutes: number;
  legalNotice: string;
  privacyPolicy: string;
  termsOfSale: string;
  shippingPolicy: string;
  returnPolicy: string;
  faqItems: { question: string; answer: string }[];
}

export const DEFAULT_SITE_SETTINGS: SiteSettingsBundle = {
  shopName: JUPITER_BRAND.name,
  tagline: JUPITER_BRAND.tagline,
  motto: JUPITER_BRAND.motto,
  logoUrl: "/images/jupiter-monogram.png",
  faviconUrl: "/images/jupiter-monogram.png",
  email: JUPITER_BRAND.email,
  phonePrimary: JUPITER_BRAND.phonePrimary,
  phoneSecondary: JUPITER_BRAND.phoneSecondary,
  address: JUPITER_BRAND.address,
  facebook: JUPITER_BRAND.social.facebook,
  tiktok: JUPITER_BRAND.social.tiktok,
  instagram: JUPITER_BRAND.social.instagram,
  currency: "MGA",
  defaultLanguage: "fr",
  heroTitle: JUPITER_BRAND.heroTitle,
  heroDescription: JUPITER_BRAND.heroDescription,
  heroBannerUrl: "/images/bannier-jupiter.webp",
  universeTitle: "L'univers Maison d'Édition Jupiter",
  universeText:
    "Maison d'édition généraliste basée à Madagascar, Jupiter est une destination intellectuelle et créative ouverte sur le monde. Nous publions et diffusons des ouvrages variés — littérature, romans, mangas, bandes dessinées, apprentissage des langues et culture — avec une exigence constante d'excellence éditoriale.",
  newsletterTitle: "RESTEZ EN ORBITE AVEC JUPITER",
  newsletterSubtitle:
    "Recevez en avant-première nos nouvelles parutions, séances de dédicaces, collections thématiques et offres exclusives.",
  seoTitle: "Maison d'Édition Jupiter — Librairie en ligne à Madagascar",
  seoDescription:
    "Découvrez la boutique officielle de Maison d'Édition Jupiter à Madagascar : romans, littérature, mangas, apprentissage du coréen et ouvrages culturels.",
  stockReservationMinutes: Number(process.env.STOCK_RESERVATION_MINUTES || 20),
  legalNotice:
    "Éditeur du site : Maison d'Édition Jupiter — Lot VB II 1032, Malaza Tanjombato, Madagascar. Contact : contact@edition-jupiter.com | Tél : 034 87 737 15 / 032 51 278 80.",
  privacyPolicy:
    "Maison d'Édition Jupiter collecte uniquement les données nécessaires à la gestion de votre compte client, au traitement de vos commandes, à la livraison et à l'envoi de la newsletter lorsque vous y avez consenti. Vos données ne sont jamais revendues à des tiers.",
  termsOfSale:
    "Les prix affichés sur la boutique sont exprimés en Ariary (MGA). Une commande n'est définitive qu'après validation confirmée côté serveur par le prestataire de paiement choisi. Les stocks sont réservés temporairement pendant le processus de paiement.",
  shippingPolicy:
    "Nous livrons à Antananarivo, en périphérie et dans les provinces de Madagascar via nos transporteurs partenaires, et proposons également le retrait sur place à Malaza Tanjombato selon les tarifs configurés lors de la commande.",
  returnPolicy:
    "En cas d'ouvrage endommagé à la réception ou d'erreur de préparation, contactez notre équipe sous 48 heures à contact@edition-jupiter.com avec votre numéro de commande et une photo de l'article pour un échange ou remboursement.",
  faqItems: [
    {
      question: "Comment passer commande sur Maison d'Édition Jupiter ?",
      answer:
        "Sélectionnez vos ouvrages dans la boutique, ajoutez-les à votre panier, puis suivez les 4 étapes de commande : coordonnées, mode de livraison, règlement sécurisé et confirmation.",
    },
    {
      question: "Quels moyens de paiement sont acceptés ?",
      answer:
        "Vous pouvez régler par Mobile Money (MVola, Orange Money, Airtel Money) ou par carte bancaire via Hosted Checkout Papi selon les passerelles activées.",
    },
    {
      question: "Livrez-vous partout à Madagascar ?",
      answer:
        "Oui ! Nous assurons la livraison à Antananarivo, en périphérie, dans les principales villes de province, ainsi que le retrait sur place à Lot VB II 1032, Malaza Tanjombato.",
    },
    {
      question: "Comment suivre ma commande ?",
      answer:
        "Connectez-vous à votre Espace Client dans la rubrique « Mes commandes » pour consulter le statut de paiement, le numéro de suivi et l'historique d'expédition.",
    },
  ],
};

interface CachedSiteSettings {
  expiresAt: number;
  data: SiteSettingsBundle;
}

const globalForSettings = globalThis as unknown as {
  siteSettingsCache?: CachedSiteSettings;
};

export function clearSiteSettingsCache(): void {
  globalForSettings.siteSettingsCache = undefined;
}

export async function getSiteSettings(): Promise<SiteSettingsBundle> {
  const now = Date.now();
  const cached = globalForSettings.siteSettingsCache;
  if (cached && cached.expiresAt > now) {
    return cached.data;
  }

  try {
    const rows = await prisma.siteSetting.findMany({
      where: { group: { notIn: ["PAYMENT_SECRETS", "AUTH_SECRETS"] } },
    });
    if (!rows.length) return DEFAULT_SITE_SETTINGS;

    const merged: Record<string, unknown> = { ...DEFAULT_SITE_SETTINGS };
    for (const row of rows) {
      if (
        row.key.startsWith("papi_secret_") ||
        row.key.startsWith("google_oauth_")
      ) {
        continue;
      }
      merged[row.key] = row.value;
    }
    const result = merged as unknown as SiteSettingsBundle;
    globalForSettings.siteSettingsCache = {
      expiresAt: now + 30_000,
      data: result,
    };
    return result;
  } catch {
    return DEFAULT_SITE_SETTINGS;
  }
}
