import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  hasPermission,
  logAdminAction,
  requireAdmin,
  verifySameOrigin,
} from "@/lib/auth";
import { PERMISSIONS } from "@/lib/constants";
import { clearSiteSettingsCache, getSiteSettings } from "@/lib/settings";
import { paymentService } from "@/lib/payments/payment-service";
import {
  getMaskedPapiConfigSummary,
  PAYMENT_SECRETS_GROUP,
  savePapiConfigToDb,
} from "@/lib/payments/papi-config";
import {
  AUTH_SECRETS_GROUP,
  getMaskedGoogleOAuthSummary,
  saveGoogleOAuthConfigToDb,
} from "@/lib/auth/google-config";
import { getClientIp } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

export async function GET() {
  const { user, errorResponse } = await requireAdmin(PERMISSIONS.CONTENT_MANAGE);
  if (errorResponse) return errorResponse;

  const canManageSecrets = hasPermission(user, PERMISSIONS.SETTINGS_MANAGE);
  const [settings, paymentMethods, papiConfig, googleOAuth] = await Promise.all([
    getSiteSettings(),
    paymentService.getAvailablePaymentMethodsAsync(),
    canManageSecrets ? getMaskedPapiConfigSummary() : Promise.resolve(null),
    canManageSecrets ? getMaskedGoogleOAuthSummary() : Promise.resolve(null),
  ]);

  return NextResponse.json({
    settings,
    paymentMethods,
    papiConfig,
    googleOAuth,
    canManagePaymentSecrets: canManageSecrets,
  });
}

export async function PUT(request: Request) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json(
      { error: "Origine non autorisée." },
      { status: 403 }
    );
  }

  try {
    const body = (await request.json()) as {
      updates?: Record<string, unknown>;
      group?: string;
      papiConfig?: {
        apiKey?: string;
        webhookSecret?: string;
        baseUrl?: string;
        enabled?: boolean;
      };
      googleOAuth?: {
        clientId?: string;
        clientSecret?: string;
        enabled?: boolean;
      };
    };

    // Dedicated SUPER_ADMIN path for encrypted Papi.mg gateway credentials
    if (body.group === PAYMENT_SECRETS_GROUP && body.papiConfig) {
      const { user, errorResponse } = await requireAdmin(
        PERMISSIONS.SETTINGS_MANAGE
      );
      if (errorResponse) return errorResponse;

      const updatedSummary = await savePapiConfigToDb({
        apiKey: body.papiConfig.apiKey,
        webhookSecret: body.papiConfig.webhookSecret,
        baseUrl: body.papiConfig.baseUrl,
        enabled: body.papiConfig.enabled,
      });

      await logAdminAction({
        adminUserId: user.id,
        action: "PAYMENT_CONFIG_UPDATE",
        entityType: "SiteSetting",
        details: {
          provider: "PAPI",
          apiKeyUpdated: Boolean(body.papiConfig.apiKey?.trim()),
          webhookSecretUpdated: Boolean(body.papiConfig.webhookSecret?.trim()),
          enabled: updatedSummary.enabled,
        },
        ipAddress: getClientIp(request.headers),
      });

      const paymentMethods =
        await paymentService.getAvailablePaymentMethodsAsync();
      return NextResponse.json({
        papiConfig: updatedSummary,
        paymentMethods,
      });
    }

    // Dedicated SUPER_ADMIN path for encrypted Google OAuth credentials
    if (body.group === AUTH_SECRETS_GROUP && body.googleOAuth) {
      const { user, errorResponse } = await requireAdmin(
        PERMISSIONS.SETTINGS_MANAGE
      );
      if (errorResponse) return errorResponse;

      const updatedGoogle = await saveGoogleOAuthConfigToDb({
        clientId: body.googleOAuth.clientId,
        clientSecret: body.googleOAuth.clientSecret,
        enabled: body.googleOAuth.enabled,
      });

      await logAdminAction({
        adminUserId: user.id,
        action: "GOOGLE_OAUTH_CONFIG_UPDATE",
        entityType: "SiteSetting",
        details: {
          clientIdUpdated: Boolean(body.googleOAuth.clientId?.trim()),
          clientSecretUpdated: Boolean(body.googleOAuth.clientSecret?.trim()),
          enabled: updatedGoogle.enabled,
        },
        ipAddress: getClientIp(request.headers),
      });

      return NextResponse.json({ googleOAuth: updatedGoogle });
    }

    const { user, errorResponse } = await requireAdmin(
      PERMISSIONS.CONTENT_MANAGE
    );
    if (errorResponse) return errorResponse;

    const updates = body.updates ?? {};
    const group = body.group || "GENERAL";

    for (const [key, value] of Object.entries(updates)) {
      if (key.startsWith("papi_secret_") || key.startsWith("google_oauth_")) {
        continue;
      }
      await prisma.siteSetting.upsert({
        where: { key },
        update: { value: value as object, group },
        create: { key, value: value as object, group },
      });
    }

    clearSiteSettingsCache();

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
