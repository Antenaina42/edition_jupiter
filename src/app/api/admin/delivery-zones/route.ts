import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { logAdminAction, requireAdmin, verifySameOrigin } from "@/lib/auth";
import { PERMISSIONS } from "@/lib/constants";
import { deliveryZoneSchema } from "@/lib/validation";
import { getClientIp } from "@/lib/rate-limit";

export async function GET() {
  const { errorResponse } = await requireAdmin(PERMISSIONS.DELIVERY_MANAGE);
  if (errorResponse) return errorResponse;

  const zones = await prisma.deliveryZone.findMany({
    orderBy: [{ sortOrder: "asc" }, { feeMinor: "asc" }],
  });
  return NextResponse.json({ zones });
}

export async function POST(request: Request) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Origine non autorisée." }, { status: 403 });
  }

  const { user, errorResponse } = await requireAdmin(PERMISSIONS.DELIVERY_MANAGE);
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json();
    const parsed = deliveryZoneSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Données invalides." },
        { status: 400 }
      );
    }

    const zone = await prisma.deliveryZone.create({ data: parsed.data });

    await logAdminAction({
      adminUserId: user.id,
      action: "DELIVERY_ZONE_CREATE",
      entityType: "DeliveryZone",
      entityId: zone.id,
      details: { name: zone.name },
      ipAddress: getClientIp(request.headers),
    });

    return NextResponse.json({ zone }, { status: 201 });
  } catch (err) {
    console.error("[API admin delivery-zones POST]", err);
    return NextResponse.json(
      { error: "Erreur création zone de livraison." },
      { status: 400 }
    );
  }
}
