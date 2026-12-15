import path from "path";
import * as XLSX from "xlsx";
import { CATALOG_META_PART1, type BookCatalogMeta } from "./catalog-data-part1";
import { CATALOG_META_PART2 } from "./catalog-data-part2";

export type { BookCatalogMeta };

export const BOOK_CATALOG_META: Record<string, BookCatalogMeta> = {
  ...CATALOG_META_PART1,
  ...CATALOG_META_PART2,
};

export interface CoherentCategorySeed {
  slug: string;
  name: string;
  description: string;
  displayOrder: number;
  imageUrl: string;
  isActive: boolean;
}

export const COHERENT_CATEGORIES: CoherentCategorySeed[] = [
  {
    slug: "auteurs-malagasy",
    name: "Auteurs Malagasy",
    description:
      "Romans contemporains, récits de vie, sagas fantastiques et voix littéraires de Madagascar publiés par Maison d'Édition Jupiter.",
    displayOrder: 1,
    imageUrl: "/uploads/books/p0060.webp",
    isActive: true,
  },
  {
    slug: "langue-coreenne",
    name: "Langue coréenne",
    description:
      "Méthode complète Talk To Me In Korean, dictionnaire bilingue, guides francophones et recueils culturels pour maîtriser le coréen.",
    displayOrder: 2,
    imageUrl: "/uploads/books/p0001.webp",
    isActive: true,
  },
  {
    slug: "developpement-personnel",
    name: "Développement personnel & Psychologie",
    description:
      "Habitudes durables, gestion des émotions, confiance en soi, communication et équilibre intérieur en français et en anglais.",
    displayOrder: 3,
    imageUrl: "/uploads/books/p0092.webp",
    isActive: true,
  },
  {
    slug: "business-et-finance",
    name: "Business, Finance & Leadership",
    description:
      "Éducation financière, entrepreneuriat, vente éthique, stratégie d'entreprise et leadership.",
    displayOrder: 4,
    imageUrl: "/uploads/books/p0181.webp",
    isActive: true,
  },
  {
    slug: "litterature",
    name: "Littérature & Biographies",
    description:
      "Grands classiques intemporels, théâtre, récits initiatiques et mémoires marquants.",
    displayOrder: 5,
    imageUrl: "/uploads/books/p0072.webp",
    isActive: true,
  },
  {
    slug: "culture-et-connaissances",
    name: "Culture, Stratégie & Sciences",
    description:
      "Philosophie, sciences cognitives, astrophysique, pensée stratégique, échecs et documents d'histoire.",
    displayOrder: 6,
    imageUrl: "/uploads/books/p0157.webp",
    isActive: true,
  },
  {
    slug: "apprentissage-des-langues",
    name: "Apprentissage des langues",
    description:
      "Manuels structurés de mandarin, préparation HSK et méthodes polyglottes d'immersion rapide.",
    displayOrder: 7,
    imageUrl: "/uploads/books/p0067.webp",
    isActive: true,
  },
  {
    slug: "jeunesse",
    name: "Jeunesse & Éducation",
    description:
      "Contes enchantés de Madagascar, récits d'éveil et guides d'accompagnement éducatif.",
    displayOrder: 8,
    imageUrl: "/uploads/books/demo-conte-madagascar.webp",
    isActive: true,
  },
  {
    slug: "mangas-et-bandes-dessinees",
    name: "Mangas et bandes dessinées",
    description:
      "Bandes dessinées originales d'auteurs malagasy et créations illustrées contemporaines.",
    displayOrder: 9,
    imageUrl: "/uploads/books/demo-galasan.webp",
    isActive: true,
  },
];

export const INACTIVE_LEGACY_CATEGORY_SLUGS = [
  "romans",
  "autres-publications",
  "developpement-personnelle",
];

// Banner crops kept cleanly for titles whose high-res separate file is not yet in livre/
export const EXISTING_DEMO_COVER_MAP: Record<string, string> = {
  P0040: "/uploads/books/demo-dictionnaire-coreen.webp",
  P0041: "/uploads/books/demo-coreen-main.webp",
  P0042: "/uploads/books/demo-coreen-quotidien.webp",
  P0043: "/uploads/books/demo-coreen-ultime.webp",
  P0044: "/uploads/books/demo-bts-diary.webp",
  P0047: "/uploads/books/demo-conte-madagascar.webp",
  P0050: "/uploads/books/demo-audacieux-contrat.webp",
  P0051: "/uploads/books/demo-sos-bebe.webp",
  P0052: "/uploads/books/demo-rainbow-seven-2.webp",
  P0053: "/uploads/books/demo-apprentissage-vie.webp",
  P0054: "/uploads/books/demo-auditorium-bleu.webp",
  P0057: "/uploads/books/demo-head-art.webp",
  P0058: "/uploads/books/demo-galasan.webp",
  P0059: "/uploads/books/demo-ma-parole-interieure.webp",
};

// Excel 365 embedded images mapped directly to their exact rows in 'Auteur Malagasy'
export const EMBEDDED_SPREAD_COVERS: Record<
  string,
  { fileName: string; cropLeft?: number }
> = {
  P0045: { fileName: "image1.png" },
  P0046: { fileName: "image2.png" },
  P0048: { fileName: "image3.png" },
  P0049: { fileName: "image4.jpeg" },
  P0055: { fileName: "image5.jpeg", cropLeft: 1368 },
  P0056: { fileName: "image6.png", cropLeft: 1352 },
  P0060: { fileName: "image7.png", cropLeft: 1785 },
  P0061: { fileName: "image8.png", cropLeft: 1368 },
};

export interface NormalizedExcelBook {
  code: string;
  sheetName: string;
  title: string;
  authorName: string;
  priceMinor: number;
  categorySlug: string;
  language: string;
  subtitle: string | null;
  format: string;
  isFeatured: boolean;
  shortDescription: string;
  description: string;
}

interface RawExcelRow {
  id?: string | number;
  nom?: string;
  prix?: number | string;
  type?: string;
}

export function loadNormalizedExcelBooks(
  excelPath = path.join(process.cwd(), "livre", "boteo-ecommerce (1).xlsx")
): NormalizedExcelBook[] {
  const wb = XLSX.readFile(excelPath);
  const results: NormalizedExcelBook[] = [];

  for (const sheetName of wb.SheetNames) {
    const rows = XLSX.utils.sheet_to_json<RawExcelRow>(wb.Sheets[sheetName], {
      defval: "",
    });
    for (const row of rows) {
      const code = String(row.id || "").trim().toUpperCase();
      if (!code || !/^P\d+$/.test(code)) continue;

      const meta = BOOK_CATALOG_META[code];
      if (!meta) {
        throw new Error(`Métadonnées manquantes dans catalog-data pour ${code}`);
      }

      const rawTitle = String(row.nom || "").trim();
      const rawAuthor = String(row.type || "").trim();
      const priceMinor = Math.round(Number(row.prix || 0));

      if (!rawTitle || !Number.isFinite(priceMinor) || priceMinor <= 0) {
        throw new Error(`Ligne Excel invalide pour ${code}: ${JSON.stringify(row)}`);
      }

      results.push({
        code,
        sheetName,
        title: meta.title || rawTitle,
        authorName:
          meta.authorName ||
          (rawAuthor && rawAuthor !== "-" ? rawAuthor : "Collectif Éditorial"),
        priceMinor,
        categorySlug: meta.categorySlug,
        language: meta.language,
        subtitle: meta.subtitle || null,
        format: meta.format || "Broché",
        isFeatured: Boolean(meta.isFeatured),
        shortDescription: meta.shortDescription,
        description: meta.description,
      });
    }
  }

  return results;
}
