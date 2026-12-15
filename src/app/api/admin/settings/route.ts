import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { logAdminAction, requireAdmin, verifySameOrigin } from "@/lib/auth";
import { PERMISSIONS } from "@/lib/constants";
import { getSiteSettings } from "@/lib/settings";
import { paymentService } from "@/lib/payments/payment-service";
import { getClientIp } from "@/lib/rate-limit";

export async function GET() {
  const { errorResponse } = await requireAdmin(PERMISSIONS.CONTENT_MANAGE);
  if (errorResponse) return errorResponse;

  const settings = await getSiteSettings();
  const paymentMethods = paymentService.getAvailablePaymentMethods();
  return NextResponse.json({ settings, paymentMethods });
}

export async function PUT(request: Request) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Origine non autorisée." }, { status: 403 });
  }

  const { user, errorResponse } = await requireAdmin(PERMISSIONS.CONTENT_MANAGE);
  if (errorResponse) return errorResponse;

  try {
    const body = (await request.json()) as {
      updates?: Record<string, unknown>;
      group?: string;
    };
    const updates = body.updates ?? {};
    const group = body.group || "GENERAL";

    for (const [key, value] of Object.entries(updates)) {
      await prisma.siteSetting.upsert({
        where: { key },
        update: { value: value as object, group },
        create: { key, value: value as object, group },
      });
    }

    await logAdminAction({
      adminUserId: user.id,
      action: "SETTINGS_UPDATE",
      entityType: "SiteSetting",
      details: { keys: Object.keys(updates) },
      ipAddress: getClientIp(request.headers),
    });

    const settings = await getSiteSettings();
    return NextResponse.json({ settings });
  } catch (err) {
    console.error("[API admin settings PUT]", err);
    return NextResponse.json(
      { error: "Erreur lors de la sauvegarde des paramètres." },
      { status: 500 }
    );
  }
}
