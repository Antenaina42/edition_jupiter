import type { Metadata, Viewport } from "next";
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";
import "@fontsource/playfair-display/400.css";
import "@fontsource/playfair-display/400-italic.css";
import "@fontsource/playfair-display/600.css";
import "@fontsource/playfair-display/600-italic.css";
import "@fontsource/playfair-display/700.css";
import "./globals.css";
import { StoreProvider } from "@/components/providers/StoreProvider";
import { getSiteSettings } from "@/lib/settings";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { CartDrawer } from "@/components/cart/CartDrawer";

export const dynamic = "force-dynamic";

export const viewport: Viewport = {
  themeColor: "#A77CC3",
  width: "device-width",
  initialScale: 1,
};

function getCanonicalSiteUrl(): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(
    /\/+$/,
    ""
  );
  if (configured && !configured.includes("localhost")) {
    return configured;
  }
  return "https://edition-jupiter.com";
}

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  const baseUrl = getCanonicalSiteUrl();

  return {
    metadataBase: new URL(baseUrl),
    title: {
      default: settings.seoTitle,
      template: `%s | ${settings.shopName}`,
    },
    description: settings.seoDescription,
    applicationName: settings.shopName,
    authors: [{ name: settings.shopName, url: baseUrl }],
    creator: "M IT LevelUp",
    publisher: settings.shopName,
    alternates: {
      canonical: "./",
    },
    keywords: [
      "Maison d'Édition Jupiter",
      "Éditions Jupiter Madagascar",
      "Librairie en ligne Madagascar",
      "Achat de livres Antananarivo",
      "Achat de livres Madagascar",
      "Livres et publications Madagascar",
      "Livres de langue coréenne Madagascar",
      "Auteurs Malagasy",
      "Romans Madagascar",
      "Paiement MVola Orange Money Airtel Money livres",
    ],
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-video-preview": -1,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
    openGraph: {
      title: settings.seoTitle,
      description: settings.seoDescription,
      url: baseUrl,
      type: "website",
      locale: "fr_MG",
      siteName: settings.shopName,
      images: [
        {
          url: settings.heroBannerUrl || "/images/bannier-jupiter.webp",
          width: 1600,
          height: 837,
          alt: settings.shopName,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: settings.seoTitle,
      description: settings.seoDescription,
      images: [settings.heroBannerUrl || "/images/bannier-jupiter.webp"],
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const settings = await getSiteSettings();
  const baseUrl = getCanonicalSiteUrl();

  const siteJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["Organization", "BookStore"],
        "@id": `${baseUrl}/#organization`,
        name: settings.shopName,
        url: baseUrl,
        logo: `${baseUrl}${settings.logoUrl || "/images/jupiter-monogram.png"}`,
        image: `${baseUrl}${settings.heroBannerUrl || "/images/bannier-jupiter.webp"}`,
        email: settings.email,
        telephone: settings.phonePrimary,
        slogan: settings.tagline,
        description: settings.seoDescription,
        address: {
          "@type": "PostalAddress",
          streetAddress: settings.address,
          addressLocality: "Antananarivo",
          addressCountry: "MG",
        },
        priceRange: "MGA",
      },
      {
        "@type": "WebSite",
        "@id": `${baseUrl}/#website`,
        url: baseUrl,
        name: settings.shopName,
        inLanguage: "fr-MG",
        publisher: { "@id": `${baseUrl}/#organization` },
        potentialAction: {
          "@type": "SearchAction",
          target: {
            "@type": "EntryPoint",
            urlTemplate: `${baseUrl}/boutique?q={search_term_string}`,
          },
          "query-input": "required name=search_term_string",
        },
      },
    ],
  };

  return (
    <html lang="fr">
      <body className="min-h-screen flex flex-col bg-[#FCFBFE] text-[#1C1824] antialiased selection:bg-[#E6A6C8]/35 selection:text-[#1C1824]">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(siteJsonLd) }}
        />
        <StoreProvider>
          <SiteHeader shopName={settings.shopName} logoUrl={settings.logoUrl} />
          <CartDrawer />
          <main className="flex-1">{children}</main>
          <SiteFooter settings={settings} />
        </StoreProvider>
      </body>
    </html>
  );
}
