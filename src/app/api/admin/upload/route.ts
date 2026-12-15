import { NextResponse } from "next/server";
import crypto from "crypto";
import fs from "fs/promises";
import path from "path";
import sharp from "sharp";
import { requireAdmin, verifySameOrigin } from "@/lib/auth";
import { PERMISSIONS } from "@/lib/constants";

const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB
const MAX_PDF_BYTES = 15 * 1024 * 1024; // 15 MB

function isPdfSignature(buf: Buffer): boolean {
  return buf.slice(0, 4).toString("ascii") === "%PDF";
}

export async function POST(request: Request) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Origine non autorisée." }, { status: 403 });
  }

  const { errorResponse } = await requireAdmin(PERMISSIONS.BOOKS_WRITE);
  if (errorResponse) return errorResponse;

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const kind = String(formData.get("kind") || "image");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Aucun fichier reçu." }, { status: 400 });
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const uploadDir = path.join(process.cwd(), "public", "uploads", "custom");
    await fs.mkdir(uploadDir, { recursive: true });

    if (kind === "pdf") {
      if (file.type !== "application/pdf" || !isPdfSignature(buffer)) {
        return NextResponse.json(
          { error: "Seuls les fichiers PDF valides sont acceptés." },
          { status: 400 }
        );
      }
      if (buffer.length > MAX_PDF_BYTES) {
        return NextResponse.json(
          { error: "Le fichier PDF dépasse la limite de 15 Mo." },
          { status: 400 }
        );
      }
      const filename = `preview-${Date.now()}-${crypto.randomBytes(6).toString("hex")}.pdf`;
      await fs.writeFile(path.join(uploadDir, filename), buffer);
      return NextResponse.json({ url: `/uploads/custom/${filename}` }, { status: 201 });
    }

    if (buffer.length > MAX_IMAGE_BYTES) {
      return NextResponse.json(
        { error: "L'image dépasse la taille maximale de 5 Mo." },
        { status: 400 }
      );
    }

    const allowedMimes = new Set([
      "image/jpeg",
      "image/png",
      "image/webp",
      "image/avif",
    ]);
    if (!allowedMimes.has(file.type)) {
      return NextResponse.json(
        { error: "Format d'image non supporté (JPEG, PNG, WebP, AVIF uniquement)." },
        { status: 400 }
      );
    }

    // Re-encode via sharp to strip metadata/EXIF and validate genuine image binary
    const optimized = await sharp(buffer)
      .rotate()
      .resize({ width: 1200, height: 1600, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 88 })
      .toBuffer();

    const filename = `img-${Date.now()}-${crypto.randomBytes(6).toString("hex")}.webp`;
    await fs.writeFile(path.join(uploadDir, filename), optimized);

    return NextResponse.json({ url: `/uploads/custom/${filename}` }, { status: 201 });
  } catch (err) {
    console.error("[API admin upload]", err);
    return NextResponse.json(
      { error: "Fichier invalide ou erreur lors de l'importation." },
      { status: 400 }
    );
  }
}
