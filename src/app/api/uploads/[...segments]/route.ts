import { NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";

const ALLOWED_FOLDERS = new Set(["custom", "books"]);
const SAFE_SEGMENT = /^[a-zA-Z0-9._-]+$/;

const MIME_BY_EXT: Record<string, string> = {
  ".webp": "image/webp",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".avif": "image/avif",
  ".pdf": "application/pdf",
};

export async function GET(
  _request: Request,
  context: { params: Promise<{ segments: string[] }> }
) {
  try {
    const { segments } = await context.params;
    if (!segments || segments.length !== 2) {
      return NextResponse.json({ error: "Chemin invalide." }, { status: 400 });
    }

    const [folder, filename] = segments;
    if (
      !ALLOWED_FOLDERS.has(folder) ||
      !SAFE_SEGMENT.test(filename) ||
      filename.includes("..")
    ) {
      return NextResponse.json({ error: "Accès refusé." }, { status: 403 });
    }

    const ext = path.extname(filename).toLowerCase();
    const contentType = MIME_BY_EXT[ext];
    if (!contentType) {
      return NextResponse.json({ error: "Type non autorisé." }, { status: 403 });
    }

    const uploadsRoot = path.resolve(process.cwd(), "public", "uploads");
    const targetPath = path.resolve(uploadsRoot, folder, filename);
    if (!targetPath.startsWith(uploadsRoot + path.sep)) {
      return NextResponse.json({ error: "Accès refusé." }, { status: 403 });
    }

    const fileBuffer = await fs.readFile(targetPath);

    return new NextResponse(fileBuffer, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Content-Length": String(fileBuffer.byteLength),
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch {
    return NextResponse.json({ error: "Fichier introuvable." }, { status: 404 });
  }
}
