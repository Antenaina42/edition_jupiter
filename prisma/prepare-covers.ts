import fs from "fs";
import path from "path";
import sharp from "sharp";
import {
  EMBEDDED_SPREAD_COVERS,
  EXISTING_DEMO_COVER_MAP,
  loadNormalizedExcelBooks,
} from "./catalog-data";

const OUT_DIR = path.join(process.cwd(), "public", "uploads", "books");
const SCRATCH_MEDIA_DIR =
  "C:\\Users\\G17\\.gemini\\antigravity\\brain\\6707fe56-c919-444e-857f-95602196c65d\\scratch\\excel_media";

const CATEGORY_THEMES: Record<
  string,
  { bg1: string; bg2: string; accent: string; ink: string; badge: string }
> = {
  "langue-coreenne": {
    bg1: "#F4F0FA",
    bg2: "#E7DEF6",
    accent: "#6E4A9E",
    ink: "#24212B",
    badge: "LANGUE CORÉENNE",
  },
  "auteurs-malagasy": {
    bg1: "#FDF3F7",
    bg2: "#F6DCE9",
    accent: "#A44C82",
    ink: "#24212B",
    badge: "AUTEURS MALAGASY",
  },
  "developpement-personnel": {
    bg1: "#F5F2FB",
    bg2: "#E8DFF7",
    accent: "#7B56AD",
    ink: "#24212B",
    badge: "DÉVELOPPEMENT PERSONNEL",
  },
  "business-et-finance": {
    bg1: "#FAF7F2",
    bg2: "#EFE8DC",
    accent: "#8A6331",
    ink: "#24212B",
    badge: "BUSINESS & FINANCE",
  },
  litterature: {
    bg1: "#FBF4F4",
    bg2: "#F0DFDF",
    accent: "#8B3B52",
    ink: "#24212B",
    badge: "LITTÉRATURE",
  },
  "culture-et-connaissances": {
    bg1: "#F2F5F8",
    bg2: "#E1E8F0",
    accent: "#3D5578",
    ink: "#24212B",
    badge: "CULTURE & SAVOIRS",
  },
  "apprentissage-des-langues": {
    bg1: "#F1F8F6",
    bg2: "#DCEEE8",
    accent: "#2D7160",
    ink: "#24212B",
    badge: "LANGUES DU MONDE",
  },
  jeunesse: {
    bg1: "#FFF8F1",
    bg2: "#FCE8D5",
    accent: "#B46437",
    ink: "#24212B",
    badge: "JEUNESSE & ÉDUCATION",
  },
  "mangas-et-bandes-dessinees": {
    bg1: "#F9F3FA",
    bg2: "#EEDDF5",
    accent: "#8A4CA8",
    ink: "#24212B",
    badge: "BANDES DESSINÉES",
  },
};

function escXml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function wrapLines(text: string, maxChars: number, maxLines: number): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let current = "";

  for (let i = 0; i < words.length; i += 1) {
    const w = words[i];
    const candidate = current ? `${current} ${w}` : w;
    if (candidate.length <= maxChars) {
      current = candidate;
    } else {
      if (lines.length < maxLines - 1) {
        if (current) lines.push(current);
        current = w;
      } else {
        const tail = `${current.slice(0, Math.max(1, maxChars - 1))}…`;
        lines.push(tail);
        return lines;
      }
    }
  }
  if (current) lines.push(current);
  return lines;
}

function findJpgByBookCode(): Map<string, string> {
  const map = new Map<string, string>();
  const livreRoot = path.join(process.cwd(), "livre");
  for (const entry of fs.readdirSync(livreRoot)) {
    const dir = path.join(livreRoot, entry);
    if (!fs.statSync(dir).isDirectory()) continue;
    for (const file of fs.readdirSync(dir)) {
      const m = file.match(/_(p\d{4})\.(jpg|jpeg|png|webp)$/i);
      if (m) {
        map.set(m[1].toUpperCase(), path.join(dir, file));
      }
    }
  }
  return map;
}

async function generateEditorialHouseCover(params: {
  outPath: string;
  title: string;
  authorName: string;
  categorySlug: string;
  language: string;
}) {
  const theme =
    CATEGORY_THEMES[params.categorySlug] ||
    CATEGORY_THEMES["developpement-personnel"];
  const titleLines = wrapLines(params.title, 20, 6);
  const authorLines = wrapLines(params.authorName.toUpperCase(), 30, 2);

  const fontSize =
    titleLines.length >= 5
      ? 42
      : titleLines.length === 4
      ? 46
      : titleLines.length === 3
      ? 52
      : 58;
  const lineHeight = Math.round(fontSize * 1.24);
  const blockStartY = Math.round(
    450 - ((titleLines.length - 1) * lineHeight) / 2
  );

  const titleSvg = titleLines
    .map(
      (line, idx) =>
        `<text x="360" y="${blockStartY + idx * lineHeight}" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-weight="700" font-size="${fontSize}" fill="${theme.ink}">${escXml(line)}</text>`
    )
    .join("\n");

  const authorStartY = Math.max(
    670,
    blockStartY + titleLines.length * lineHeight + 48
  );
  const authorSvg = authorLines
    .map(
      (line, idx) =>
        `<text x="360" y="${authorStartY + idx * 32}" text-anchor="middle" font-family="'Segoe UI', Arial, sans-serif" font-weight="600" font-size="22" letter-spacing="2.2" fill="${theme.accent}">${escXml(line)}</text>`
    )
    .join("\n");

  const svg = `
  <svg width="720" height="1040" viewBox="0 0 720 1040" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${theme.bg1}" />
        <stop offset="100%" stop-color="${theme.bg2}" />
      </linearGradient>
      <radialGradient id="halo" cx="50%" cy="42%" r="55%">
        <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.72" />
        <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0" />
      </radialGradient>
    </defs>

    <rect width="720" height="1040" fill="url(#bg)" />
    <rect width="720" height="1040" fill="url(#halo)" />

    <!-- Fine outer & inner editorial frame -->
    <rect x="34" y="34" width="652" height="972" rx="18" fill="none" stroke="${theme.accent}" stroke-opacity="0.28" stroke-width="2" />
    <rect x="48" y="48" width="624" height="944" rx="12" fill="none" stroke="${theme.accent}" stroke-opacity="0.14" stroke-width="1" />

    <!-- Top collection badge -->
    <text x="360" y="132" text-anchor="middle" font-family="'Segoe UI', Arial, sans-serif" font-weight="700" font-size="18" letter-spacing="3.5" fill="${theme.accent}">${escXml(theme.badge)}</text>
    <line x1="250" y1="164" x2="470" y2="164" stroke="${theme.accent}" stroke-opacity="0.35" stroke-width="1.5" />

    <!-- Title -->
    ${titleSvg}

    <!-- Author -->
    ${authorSvg}

    <!-- Jupiter Orbital Emblem & Publisher Footer -->
    <g transform="translate(360, 868)" opacity="0.82">
      <circle cx="0" cy="0" r="24" fill="none" stroke="${theme.accent}" stroke-width="1.6" />
      <ellipse cx="0" cy="0" rx="46" ry="13" transform="rotate(-16)" fill="none" stroke="${theme.accent}" stroke-width="1.5" />
    </g>
    <text x="360" y="932" text-anchor="middle" font-family="'Segoe UI', Arial, sans-serif" font-weight="700" font-size="16" letter-spacing="3.2" fill="${theme.ink}" fill-opacity="0.78">MAISON D'ÉDITION JUPITER</text>
    <text x="360" y="960" text-anchor="middle" font-family="'Segoe UI', Arial, sans-serif" font-weight="500" font-size="14" letter-spacing="1.4" fill="${theme.accent}">${escXml(params.language)}</text>
  </svg>`;

  await sharp(Buffer.from(svg)).webp({ quality: 90 }).toFile(params.outPath);
}

async function frameLowResThumbInStudioCard(params: {
  sourcePath: string;
  outPath: string;
}) {
  const upscaled = await sharp(params.sourcePath)
    .resize({ width: 440, kernel: sharp.kernel.lanczos3 })
    .sharpen({ sigma: 0.65 })
    .toBuffer({ resolveWithObject: true });

  const innerH = upscaled.info.height;
  const innerW = upscaled.info.width;
  const maxInnerH = 740;
  const finalBuffer =
    innerH > maxInnerH
      ? await sharp(params.sourcePath)
          .resize({ height: maxInnerH, kernel: sharp.kernel.lanczos3 })
          .sharpen({ sigma: 0.65 })
          .toBuffer({ resolveWithObject: true })
      : upscaled;

  const w = finalBuffer.info.width;
  const h = finalBuffer.info.height;
  const left = Math.round((720 - w) / 2);
  const top = Math.round((1040 - h) / 2) - 18;

  const bgSvg = `
  <svg width="720" height="1040" viewBox="0 0 720 1040" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="studio" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#FAF9FD" />
        <stop offset="55%" stop-color="#F3F0FA" />
        <stop offset="100%" stop-color="#E7E0F4" />
      </linearGradient>
    </defs>
    <rect width="720" height="1040" fill="url(#studio)" />
    <rect x="${left + 10}" y="${top + 16}" width="${w}" height="${h}" rx="10" fill="#24212B" fill-opacity="0.18" />
    <rect x="${left - 4}" y="${top - 4}" width="${w + 8}" height="${h + 8}" rx="8" fill="#FFFFFF" />
    <text x="360" y="988" text-anchor="middle" font-family="'Segoe UI', Arial, sans-serif" font-weight="600" font-size="14" letter-spacing="2.8" fill="#7B56AD">MAISON D'ÉDITION JUPITER</text>
  </svg>`;

  await sharp(Buffer.from(bgSvg))
    .composite([{ input: finalBuffer.data, left, top }])
    .webp({ quality: 92 })
    .toFile(params.outPath);
}

export interface PreparedCoverAsset {
  coverImageUrl: string;
  galleryUrls: string[];
  sourceKind:
    | "embedded_hd"
    | "embedded_spread"
    | "jpg_hd"
    | "jpg_framed"
    | "banner_demo"
    | "editorial_house";
}

export async function prepareAllBookCovers(): Promise<
  Map<string, PreparedCoverAsset>
> {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const books = loadNormalizedExcelBooks();
  const jpgByCode = findJpgByBookCode();
  const result = new Map<string, PreparedCoverAsset>();
  const stats: Record<string, number> = {};

  const bump = (k: PreparedCoverAsset["sourceKind"]) => {
    stats[k] = (stats[k] || 0) + 1;
  };

  for (const book of books) {
    const codeLower = book.code.toLowerCase();
    const embedded = EMBEDDED_SPREAD_COVERS[book.code];
    const jpgPath = jpgByCode.get(book.code);
    const demoUrl = EXISTING_DEMO_COVER_MAP[book.code];

    if (embedded && fs.existsSync(path.join(SCRATCH_MEDIA_DIR, embedded.fileName))) {
      const src = path.join(SCRATCH_MEDIA_DIR, embedded.fileName);
      const outPath = path.join(OUT_DIR, `${codeLower}.webp`);
      const publicUrl = `/uploads/books/${codeLower}.webp`;

      if (embedded.cropLeft !== undefined) {
        const meta = await sharp(src).metadata();
        const width = (meta.width || 2600) - embedded.cropLeft;
        const height = meta.height || 1800;
        await sharp(src)
          .extract({ left: embedded.cropLeft, top: 0, width, height })
          .resize({ width: 900, withoutEnlargement: true })
          .webp({ quality: 92 })
          .toFile(outPath);

        const spreadPath = path.join(OUT_DIR, `${codeLower}-spread.webp`);
        const spreadUrl = `/uploads/books/${codeLower}-spread.webp`;
        await sharp(src)
          .resize({ width: 1600, withoutEnlargement: true })
          .webp({ quality: 88 })
          .toFile(spreadPath);

        result.set(book.code, {
          coverImageUrl: publicUrl,
          galleryUrls: [spreadUrl],
          sourceKind: "embedded_spread",
        });
        bump("embedded_spread");
      } else {
        await sharp(src)
          .resize({ width: 900, withoutEnlargement: true })
          .webp({ quality: 92 })
          .toFile(outPath);

        result.set(book.code, {
          coverImageUrl: publicUrl,
          galleryUrls: [],
          sourceKind: "embedded_hd",
        });
        bump("embedded_hd");
      }
      continue;
    }

    if (jpgPath && fs.existsSync(jpgPath)) {
      const outPath = path.join(OUT_DIR, `${codeLower}.webp`);
      const publicUrl = `/uploads/books/${codeLower}.webp`;
      const meta = await sharp(jpgPath).metadata();
      if ((meta.width || 0) < 220) {
        await frameLowResThumbInStudioCard({ sourcePath: jpgPath, outPath });
        result.set(book.code, {
          coverImageUrl: publicUrl,
          galleryUrls: [],
          sourceKind: "jpg_framed",
        });
        bump("jpg_framed");
      } else {
        await sharp(jpgPath)
          .resize({ width: 640, kernel: sharp.kernel.lanczos3 })
          .sharpen({ sigma: 0.65 })
          .webp({ quality: 90 })
          .toFile(outPath);
        result.set(book.code, {
          coverImageUrl: publicUrl,
          galleryUrls: [],
          sourceKind: "jpg_hd",
        });
        bump("jpg_hd");
      }
      continue;
    }

    if (demoUrl && fs.existsSync(path.join(process.cwd(), "public", demoUrl))) {
      result.set(book.code, {
        coverImageUrl: demoUrl,
        galleryUrls: [],
        sourceKind: "banner_demo",
      });
      bump("banner_demo");
      continue;
    }

    const outPath = path.join(OUT_DIR, `${codeLower}.webp`);
    const publicUrl = `/uploads/books/${codeLower}.webp`;
    await generateEditorialHouseCover({
      outPath,
      title: book.title,
      authorName: book.authorName,
      categorySlug: book.categorySlug,
      language: book.language,
    });
    result.set(book.code, {
      coverImageUrl: publicUrl,
      galleryUrls: [],
      sourceKind: "editorial_house",
    });
    bump("editorial_house");
  }

  console.log("Couvertures préparées avec succès :", stats);
  return result;
}

if (require.main === module) {
  prepareAllBookCovers()
    .then((m) => console.log("Total livres couverts :", m.size))
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}
