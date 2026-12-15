import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { logAdminAction, requireAdmin, verifySameOrigin } from "@/lib/auth";
import { PERMISSIONS } from "@/lib/constants";
import { deliveryZoneSchema } from "@/lib/validation";
import { getClientIp } from "@/lib/rate-limit";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Origine non autorisée." }, { status: 403 });
  }

  const { user, errorResponse } = await requireAdmin(PERMISSIONS.DELIVERY_MANAGE);
  if (errorResponse) return errorResponse;

  try {
    const { id } = await context.params;
    const body = await request.json();
    const parsed = deliveryZoneSchema.partial().safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Données invalides." }, { status: 400 });
    }

    const zone = await prisma.deliveryZone.update({
      where: { id },
      data: parsed.data,
    });

    await logAdminAction({
      adminUserId: user.id,
      action: "DELIVERY_ZONE_UPDATE",
      entityType: "DeliveryZone",
      entityId: id,
      ipAddress: getClientIp(request.headers),
    });

    return NextResponse.json({ zone });
  } catch (err) {
    console.error("[API admin delivery-zone PATCH]", err);
    return NextResponse.json(
      { error: "Erreur modification zone de livraison." },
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

  const { user, errorResponse } = await requireAdmin(PERMISSIONS.DELIVERY_MANAGE);
  if (errorResponse) return errorResponse;

  const { id } = await context.params;
  await prisma.deliveryZone.delete({ where: { id } });

  await logAdminAction({
    adminUserId: user.id,
    action: "DELIVERY_ZONE_DELETE",
    entityType: "DeliveryZone",
    entityId: id,
    ipAddress: getClientIp(request.headers),
  });

  return NextResponse.json({ ok: true });
}
