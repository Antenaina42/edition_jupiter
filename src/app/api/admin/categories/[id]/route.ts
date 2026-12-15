import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { logAdminAction, requireAdmin, verifySameOrigin } from "@/lib/auth";
import { PERMISSIONS, slugify } from "@/lib/constants";
import { categoryPayloadSchema } from "@/lib/validation";
import { getClientIp } from "@/lib/rate-limit";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Origine non autorisée." }, { status: 403 });
  }

  const { user, errorResponse } = await requireAdmin(PERMISSIONS.CATEGORIES_MANAGE);
  if (errorResponse) return errorResponse;

  try {
    const { id } = await context.params;
    const body = await request.json();
    const parsed = categoryPayloadSchema.partial().safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Données invalides." }, { status: 400 });
    }

    const d = parsed.data;
    const category = await prisma.category.update({
      where: { id },
      data: {
        ...(d.name !== undefined ? { name: d.name } : {}),
        ...(d.slug !== undefined ? { slug: slugify(d.slug) } : {}),
        ...(d.description !== undefined ? { description: d.description } : {}),
        ...(d.imageUrl !== undefined ? { imageUrl: d.imageUrl } : {}),
        ...(d.displayOrder !== undefined ? { displayOrder: d.displayOrder } : {}),
        ...(d.isActive !== undefined ? { isActive: d.isActive } : {}),
      },
    });

    await logAdminAction({
      adminUserId: user.id,
      action: "CATEGORY_UPDATE",
      entityType: "Category",
      entityId: id,
      ipAddress: getClientIp(request.headers),
    });

    return NextResponse.json({ category });
  } catch (err) {
    console.error("[API admin category PATCH]", err);
    return NextResponse.json(
      { error: "Erreur lors de la mise à jour de la collection." },
      { status: 400 }
    );
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Origine non autorisée." }, { status: 403 });
  }

  const { user, errorResponse } = await requireAdmin(PERMISSIONS.CATEGORIES_MANAGE);
  if (errorResponse) return errorResponse;

  const { id } = await context.params;
  await prisma.category.update({
    where: { id },
    data: { deletedAt: new Date(), isActive: false },
  });

  await logAdminAction({
    adminUserId: user.id,
    action: "CATEGORY_DELETE",
    entityType: "Category",
    entityId: id,
    ipAddress: getClientIp(request.headers),
  });

  return NextResponse.json({ ok: true });
}
