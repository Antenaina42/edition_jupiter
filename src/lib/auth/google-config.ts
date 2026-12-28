import { prisma } from "@/lib/prisma";
import {
  decryptSecretValue,
  encryptSecretValue,
  maskSecretValue,
} from "@/lib/payments/papi-config";

export const AUTH_SECRETS_GROUP = "AUTH_SECRETS";

const KEY_GOOGLE_CLIENT_ID = "google_oauth_client_id";
const KEY_GOOGLE_CLIENT_SECRET = "google_oauth_client_secret";
const KEY_GOOGLE_ENABLED = "google_oauth_enabled";

export interface EffectiveGoogleOAuthConfig {
  enabled: boolean;
  clientId: string;
  clientSecret: string;
  configured: boolean;
  source: "env" | "database" | "none";
}

export interface MaskedGoogleOAuthSummary {
  enabled: boolean;
  clientIdConfigured: boolean;
  clientIdMasked: string;
  clientSecretConfigured: boolean;
  clientSecretMasked: string;
  configured: boolean;
  source: "env" | "database" | "none";
}

interface CachedGoogleSecrets {
  expiresAt: number;
  clientId: string;
  clientSecret: string;
  enabled: boolean | null;
}

const globalForGoogleCache = globalThis as unknown as {
  googleOAuthCache?: CachedGoogleSecrets;
};

export function clearGoogleOAuthCache(): void {
  globalForGoogleCache.googleOAuthCache = undefined;
}

async function readDbGoogleSecrets(): Promise<
  Omit<CachedGoogleSecrets, "expiresAt">
> {
  const now = Date.now();
  const cached = globalForGoogleCache.googleOAuthCache;
  if (cached && cached.expiresAt > now) {
    return cached;
  }

  if (process.env.VITEST === "true") {
    return { clientId: "", clientSecret: "", enabled: null };
  }

  try {
    const rows = await prisma.siteSetting.findMany({
      where: {
        group: AUTH_SECRETS_GROUP,
        key: {
          in: [
            KEY_GOOGLE_CLIENT_ID,
            KEY_GOOGLE_CLIENT_SECRET,
            KEY_GOOGLE_ENABLED,
          ],
        },
      },
    });

    let clientId = "";
    let clientSecret = "";
    let enabled: boolean | null = null;

    for (const row of rows) {
      if (row.key === KEY_GOOGLE_CLIENT_ID) {
        clientId = decryptSecretValue(row.value);
      } else if (row.key === KEY_GOOGLE_CLIENT_SECRET) {
        clientSecret = decryptSecretValue(row.value);
      } else if (
        row.key === KEY_GOOGLE_ENABLED &&
        typeof row.value === "boolean"
      ) {
        enabled = row.value;
      }
    }

    globalForGoogleCache.googleOAuthCache = {
      expiresAt: now + 15_000,
      clientId,
      clientSecret,
      enabled,
    };

    return { clientId, clientSecret, enabled };
  } catch {
    return { clientId: "", clientSecret: "", enabled: null };
  }
}

export async function getEffectiveGoogleOAuthConfig(): Promise<EffectiveGoogleOAuthConfig> {
  const envClientId = process.env.GOOGLE_CLIENT_ID?.trim() ?? "";
  const envClientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim() ?? "";
  const envEnabledRaw = process.env.GOOGLE_OAUTH_ENABLED?.trim().toLowerCase();

  const db =
    envClientId && envClientSecret
      ? { clientId: "", clientSecret: "", enabled: null }
      : await readDbGoogleSecrets();

  const enabled =
    envEnabledRaw === "false"
      ? false
      : envEnabledRaw === "true"
      ? true
      : db.enabled ?? true;

  const clientId = envClientId || db.clientId;
  const clientSecret = envClientSecret || db.clientSecret;

  const source: EffectiveGoogleOAuthConfig["source"] =
    envClientId && envClientSecret
      ? "env"
      : db.clientId && db.clientSecret
      ? "database"
      : "none";

  return {
    enabled,
    clientId,
    clientSecret,
    configured: Boolean(enabled && clientId && clientSecret),
    source,
  };
}

export async function getMaskedGoogleOAuthSummary(): Promise<MaskedGoogleOAuthSummary> {
  const cfg = await getEffectiveGoogleOAuthConfig();
  return {
    enabled: cfg.enabled,
    clientIdConfigured: Boolean(cfg.clientId),
    clientIdMasked: maskSecretValue(cfg.clientId),
    clientSecretConfigured: Boolean(cfg.clientSecret),
    clientSecretMasked: maskSecretValue(cfg.clientSecret),
    configured: cfg.configured,
    source: cfg.source,
  };
}

export async function saveGoogleOAuthConfigToDb(input: {
  clientId?: string;
  clientSecret?: string;
  enabled?: boolean;
}): Promise<MaskedGoogleOAuthSummary> {
  const ops: Promise<unknown>[] = [];

  if (typeof input.clientId === "string" && input.clientId.trim().length > 0) {
    const encrypted = encryptSecretValue(input.clientId.trim());
    ops.push(
      prisma.siteSetting.upsert({
        where: { key: KEY_GOOGLE_CLIENT_ID },
        update: { value: encrypted, group: AUTH_SECRETS_GROUP },
        create: {
          key: KEY_GOOGLE_CLIENT_ID,
          value: encrypted,
          group: AUTH_SECRETS_GROUP,
        },
      })
    );
  }

  if (
    typeof input.clientSecret === "string" &&
    input.clientSecret.trim().length > 0
  ) {
    const encrypted = encryptSecretValue(input.clientSecret.trim());
    ops.push(
      prisma.siteSetting.upsert({
        where: { key: KEY_GOOGLE_CLIENT_SECRET },
        update: { value: encrypted, group: AUTH_SECRETS_GROUP },
        create: {
          key: KEY_GOOGLE_CLIENT_SECRET,
          value: encrypted,
          group: AUTH_SECRETS_GROUP,
        },
      })
    );
  }

  if (typeof input.enabled === "boolean") {
    ops.push(
      prisma.siteSetting.upsert({
        where: { key: KEY_GOOGLE_ENABLED },
        update: { value: input.enabled, group: AUTH_SECRETS_GROUP },
        create: {
          key: KEY_GOOGLE_ENABLED,
          value: input.enabled,
          group: AUTH_SECRETS_GROUP,
        },
      })
    );
  }

  await Promise.all(ops);
  clearGoogleOAuthCache();
  return getMaskedGoogleOAuthSummary();
}

export function resolveSiteOrigin(request: Request): string {
  const forwardedProto =
    request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim() || "https";
  const forwardedHost =
    request.headers.get("x-forwarded-host")?.split(",")[0]?.trim() ||
    request.headers.get("host")?.trim();
  const derivedOrigin = forwardedHost
    ? `${forwardedHost.includes("localhost") || forwardedHost.startsWith("127.") ? "http" : forwardedProto}://${forwardedHost}`
    : "";
  const configuredSiteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(
    /\/+$/,
    ""
  );
  if (
    derivedOrigin &&
    (derivedOrigin.includes("localhost") || derivedOrigin.startsWith("http://127."))
  ) {
    return derivedOrigin;
  }
  return (
    (configuredSiteUrl && !configuredSiteUrl.includes("localhost")
      ? configuredSiteUrl
      : derivedOrigin || configuredSiteUrl) || "http://localhost:3056"
  );
}
