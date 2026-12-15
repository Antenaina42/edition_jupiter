import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { logAdminAction, requireAdmin, verifySameOrigin } from "@/lib/auth";
import { PERMISSIONS } from "@/lib/constants";
import { couponSchema } from "@/lib/validation";
import { getClientIp } from "@/lib/rate-limit";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Origine non autorisée." }, { status: 403 });
  }

  const { user, errorResponse } = await requireAdmin(PERMISSIONS.PROMOTIONS_MANAGE);
  if (errorResponse) return errorResponse;

  try {
    const { id } = await context.params;
    const body = await request.json();
    const parsed = couponSchema.partial().safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Données invalides." }, { status: 400 });
    }

    const d = parsed.data;
    const coupon = await prisma.coupon.update({
      where: { id },
      data: {
        ...(d.code !== undefined ? { code: d.code } : {}),
        ...(d.description !== undefined ? { description: d.description } : {}),
        ...(d.discountType !== undefined ? { discountType: d.discountType } : {}),
        ...(d.discountValue !== undefined ? { discountValue: d.discountValue } : {}),
        ...(d.minOrderMinor !== undefined ? { minOrderMinor: d.minOrderMinor } : {}),
        ...(d.maxUses !== undefined ? { maxUses: d.maxUses } : {}),
        ...(d.startsAt !== undefined
          ? { startsAt: d.startsAt ? new Date(d.startsAt) : null }
          : {}),
        ...(d.endsAt !== undefined
          ? { endsAt: d.endsAt ? new Date(d.endsAt) : null }
          : {}),
        ...(d.isActive !== undefined ? { isActive: d.isActive } : {}),
      },
    });

    await logAdminAction({
      adminUserId: user.id,
      action: "COUPON_UPDATE",
      entityType: "Coupon",
      entityId: id,
      ipAddress: getClientIp(request.headers),
    });

    return NextResponse.json({ coupon });
  } catch (err) {
    console.error("[API admin coupon PATCH]", err);
    return NextResponse.json(
      { error: "Erreur modification code promo." },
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

  const { user, errorResponse } = await requireAdmin(PERMISSIONS.PROMOTIONS_MANAGE);
  if (errorResponse) return errorResponse;

  const { id } = await context.params;
  await prisma.coupon.delete({ where: { id } });

  await logAdminAction({
    adminUserId: user.id,
    action: "COUPON_DELETE",
    entityType: "Coupon",
    entityId: id,
    ipAddress: getClientIp(request.headers),
  });

  return NextResponse.json({ ok: true });
}
