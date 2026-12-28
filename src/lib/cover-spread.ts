import fs from "fs/promises";
import path from "path";
import sharp from "sharp";

export interface SlicedCoverSpreadResult {
  coverImageUrl: string;
  spineImageUrl: string;
  backCoverImageUrl: string;
  coverSpreadUrl: string;
  spinePercent: number;
  width: number;
  height: number;
}

/**
 * Slices a standard full print cover spread image:
 *   [ Left: 4e de couverture (Back) | Center: Tranche (Spine) | Right: 1re de couverture (Front) ]
 * into 4 crisp WebP files optimized for both 3D hardcover previews & 2D HD inspection.
 */
export async function sliceAndSaveCoverSpread(params: {
  buffer: Buffer;
  outputDir: string;
  publicBaseUrl: string;
  filePrefix: string;
  spinePercent?: number;
}): Promise<SlicedCoverSpreadResult> {
  const { buffer, outputDir, publicBaseUrl, filePrefix } = params;
  await fs.mkdir(outputDir, { recursive: true });

  // Normalize orientation once and inspect exact dimensions
  const rotated = await sharp(buffer).rotate().toBuffer({ resolveWithObject: true });
  const srcWidth = rotated.info.width;
  const srcHeight = rotated.info.height;

  if (!srcWidth || !srcHeight || srcWidth < 200 || srcHeight < 200) {
    throw new Error("Dimensions d'image insuffisantes pour une planche 3D.");
  }

  const ratio = srcWidth / srcHeight;
  if (ratio < 1.15) {
    throw new Error(
      "Cette image semble être une face simple (portrait). Le modèle 3D complet attend une planche horizontale [Dos | Tranche | Face]."
    );
  }

  // Standard print cover spread: ~47.4% back | ~5.2% spine | ~47.4% front
  const requestedSpine = Number.isFinite(params.spinePercent)
    ? Number(params.spinePercent)
    : 5.2;
  const spinePercent = Math.min(14, Math.max(2.5, requestedSpine));

  const spineWidth = Math.max(12, Math.round((srcWidth * spinePercent) / 100));
  const panelWidth = Math.floor((srcWidth - spineWidth) / 2);
  const spineLeft = panelWidth;
  const frontLeft = panelWidth + spineWidth;
  const frontWidth = srcWidth - frontLeft;

  const spreadName = `${filePrefix}-spread.webp`;
  const frontName = `${filePrefix}-front.webp`;
  const spineName = `${filePrefix}-spine.webp`;
  const backName = `${filePrefix}-back.webp`;

  await Promise.all([
    // 1. Full spread preview (HD gallery)
    sharp(rotated.data)
      .resize({ width: 1600, withoutEnlargement: true })
      .webp({ quality: 84 })
      .toFile(path.join(outputDir, spreadName)),

    // 2. Front cover (right panel)
    sharp(rotated.data)
      .extract({ left: frontLeft, top: 0, width: frontWidth, height: srcHeight })
      .resize({ width: 760, height: 1120, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 88 })
      .toFile(path.join(outputDir, frontName)),

    // 3. Spine / Tranche (center panel)
    sharp(rotated.data)
      .extract({ left: spineLeft, top: 0, width: spineWidth, height: srcHeight })
      .resize({ width: 160, height: 1120, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 88 })
      .toFile(path.join(outputDir, spineName)),

    // 4. Back cover / 4e de couverture (left panel)
    sharp(rotated.data)
      .extract({ left: 0, top: 0, width: panelWidth, height: srcHeight })
      .resize({ width: 760, height: 1120, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 86 })
      .toFile(path.join(outputDir, backName)),
  ]);

  const base = publicBaseUrl.replace(/\/+$/, "");
  return {
    coverImageUrl: `${base}/${frontName}`,
    spineImageUrl: `${base}/${spineName}`,
    backCoverImageUrl: `${base}/${backName}`,
    coverSpreadUrl: `${base}/${spreadName}`,
    spinePercent,
    width: srcWidth,
    height: srcHeight,
  };
}
