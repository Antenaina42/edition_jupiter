import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(
    /\/+$/,
    ""
  );
  const baseUrl =
    configured && !configured.includes("localhost")
      ? configured
      : "https://edition-jupiter.com";

  const now = new Date();
  const staticRoutes: MetadataRoute.Sitemap = [
    { path: "", changeFrequency: "daily", priority: 1.0 },
    { path: "/boutique", changeFrequency: "daily", priority: 0.95 },
    {
      path: "/boutique?catalogType=JUPITER_EDITION",
      changeFrequency: "daily",
      priority: 0.92,
    },
    {
      path: "/boutique?catalogType=LIBRARY_SELECTION",
      changeFrequency: "daily",
      priority: 0.9,
    },
    { path: "/collections", changeFrequency: "weekly", priority: 0.85 },
    { path: "/a-propos", changeFrequency: "monthly", priority: 0.7 },
    { path: "/contact", changeFrequency: "monthly", priority: 0.7 },
    { path: "/faq", changeFrequency: "monthly", priority: 0.65 },
    { path: "/livraison", changeFrequency: "monthly", priority: 0.6 },
    { path: "/retours", changeFrequency: "monthly", priority: 0.5 },
    { path: "/cgv", changeFrequency: "yearly", priority: 0.4 },
    { path: "/confidentialite", changeFrequency: "yearly", priority: 0.4 },
    { path: "/mentions-legales", changeFrequency: "yearly", priority: 0.4 },
  ].map((item) => ({
    url: `${baseUrl}${item.path}`,
    lastModified: now,
    changeFrequency: item.changeFrequency as MetadataRoute.Sitemap[number]["changeFrequency"],
    priority: item.priority,
  }));

  try {
    const [books, categories] = await Promise.all([
      prisma.book.findMany({
        where: { status: "PUBLISHED", deletedAt: null },
        select: { slug: true, updatedAt: true, catalogType: true },
        orderBy: { updatedAt: "desc" },
      }),
      prisma.category.findMany({
        where: { isActive: true, deletedAt: null },
        select: { slug: true, updatedAt: true },
      }),
    ]);

    const categoryRoutes: MetadataRoute.Sitemap = categories.map((c) => ({
      url: `${baseUrl}/boutique?category=${encodeURIComponent(c.slug)}`,
      lastModified: c.updatedAt,
      changeFrequency: "weekly",
      priority: 0.8,
    }));

    const bookRoutes: MetadataRoute.Sitemap = books.map((b) => ({
      url: `${baseUrl}/livres/${b.slug}`,
      lastModified: b.updatedAt,
      changeFrequency: "weekly",
      priority: b.catalogType === "JUPITER_EDITION" ? 0.9 : 0.8,
    }));

    return [...staticRoutes, ...categoryRoutes, ...bookRoutes];
  } catch {
    return staticRoutes;
  }
}
