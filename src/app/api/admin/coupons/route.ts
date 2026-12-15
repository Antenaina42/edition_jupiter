import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { logAdminAction, requireAdmin, verifySameOrigin } from "@/lib/auth";
import { PERMISSIONS } from "@/lib/constants";
import { couponSchema } from "@/lib/validation";
import { getClientIp } from "@/lib/rate-limit";

export async function GET() {
  const { errorResponse } = await requireAdmin(PERMISSIONS.PROMOTIONS_MANAGE);
  if (errorResponse) return errorResponse;

  const coupons = await prisma.coupon.findMany({
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ coupons });
}

export async function POST(request: Request) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Origine non autorisée." }, { status: 403 });
  }

  const { user, errorResponse } = await requireAdmin(PERMISSIONS.PROMOTIONS_MANAGE);
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json();
    const parsed = couponSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Données invalides." },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const coupon = await prisma.coupon.create({
      data: {
        code: d.code,
        description: d.description || null,
        discountType: d.discountType,
        discountValue: d.discountValue,
        minOrderMinor: d.minOrderMinor,
        maxUses: d.maxUses ?? null,
        startsAt: d.startsAt ? new Date(d.startsAt) : null,
        endsAt: d.endsAt ? new Date(d.endsAt) : null,
        applicableBookIds: d.applicableBookIds ?? undefined,
        isActive: d.isActive,
      },
    });

    await logAdminAction({
      adminUserId: user.id,
      action: "COUPON_CREATE",
      entityType: "Coupon",
      entityId: coupon.id,
      details: { code: coupon.code },
      ipAddress: getClientIp(request.headers),
    });

    return NextResponse.json({ coupon }, { status: 201 });
  } catch (err) {
    console.error("[API admin coupons POST]", err);
    return NextResponse.json(
      { error: "Erreur création code promo (code déjà utilisé ?)." },
      { status: 400 }
    );
  }
}
