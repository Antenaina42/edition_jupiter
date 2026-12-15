import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { logAdminAction, requireAdmin, verifySameOrigin } from "@/lib/auth";
import { PERMISSIONS, slugify } from "@/lib/constants";
import { categoryPayloadSchema } from "@/lib/validation";
import { getClientIp } from "@/lib/rate-limit";

export async function GET() {
  const { errorResponse } = await requireAdmin(PERMISSIONS.CATEGORIES_MANAGE);
  if (errorResponse) return errorResponse;

  const categories = await prisma.category.findMany({
    where: { deletedAt: null },
    orderBy: [{ displayOrder: "asc" }, { name: "asc" }],
    include: { _count: { select: { books: true } } },
  });
  return NextResponse.json({ categories });
}

export async function POST(request: Request) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Origine non autorisée." }, { status: 403 });
  }

  const { user, errorResponse } = await requireAdmin(PERMISSIONS.CATEGORIES_MANAGE);
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json();
    const parsed = categoryPayloadSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Données invalides." },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const baseSlug = slugify(d.slug || d.name) || `cat-${Date.now()}`;
    const existing = await prisma.category.findUnique({ where: { slug: baseSlug } });
    const slug = existing ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;

    const category = await prisma.category.create({
      data: {
        name: d.name,
        slug,
        description: d.description || null,
        imageUrl: d.imageUrl || null,
        displayOrder: d.displayOrder,
        isActive: d.isActive,
      },
    });

    await logAdminAction({
      adminUserId: user.id,
      action: "CATEGORY_CREATE",
      entityType: "Category",
      entityId: category.id,
      details: { name: category.name },
      ipAddress: getClientIp(request.headers),
    });

    return NextResponse.json({ category }, { status: 201 });
  } catch (err) {
    console.error("[API admin categories POST]", err);
    return NextResponse.json(
      { error: "Erreur lors de la création de la collection." },
      { status: 400 }
    );
  }
}
