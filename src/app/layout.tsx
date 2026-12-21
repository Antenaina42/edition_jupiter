import type { Metadata } from "next";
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

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  const baseUrl =
    process.env.NEXT_PUBLIC_SITE_URL?.trim() || "http://localhost:3056";

  return {
    metadataBase: new URL(baseUrl),
    title: {
      default: settings.seoTitle,
      template: `%s | ${settings.shopName}`,
    },
    description: settings.seoDescription,
    keywords: [
      "Maison d'Édition Jupiter",
      "Librairie en ligne Madagascar",
      "Achat de livres Madagascar",
      "Livres et publications",
      "Livres de langue coréenne",
      "Auteurs Malagasy",
      "Romans Madagascar",
    ],
    openGraph: {
      title: settings.seoTitle,
      description: settings.seoDescription,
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
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const settings = await getSiteSettings();

  return (
    <html lang="fr">
      <body className="min-h-screen flex flex-col bg-[#FCFBFE] text-[#1C1824] antialiased selection:bg-[#E6A6C8]/35 selection:text-[#1C1824]">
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
