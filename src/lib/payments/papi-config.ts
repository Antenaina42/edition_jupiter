import crypto from "crypto";
import { prisma } from "@/lib/prisma";

export const PAYMENT_SECRETS_GROUP = "PAYMENT_SECRETS";

const KEY_API = "papi_secret_api_key";
const KEY_WEBHOOK = "papi_secret_webhook_secret";
const KEY_BASE_URL = "papi_secret_base_url";
const KEY_ENABLED = "papi_secret_enabled";

export interface EffectivePapiConfig {
  enabled: boolean;
  apiKey: string;
  webhookSecret: string;
  baseUrl: string;
  source: "env" | "database" | "none";
}

export interface MaskedPapiConfigSummary {
  enabled: boolean;
  baseUrl: string;
  apiKeyConfigured: boolean;
  apiKeyMasked: string;
  webhookSecretConfigured: boolean;
  webhookSecretMasked: string;
  source: "env" | "database" | "none";
}

interface CachedDbPapiSecrets {
  expiresAt: number;
  apiKey: string;
  webhookSecret: string;
  baseUrl: string;
  enabled: boolean | null;
}

const globalForPapiCache = globalThis as unknown as {
  papiSecretsCache?: CachedDbPapiSecrets;
};

function deriveVaultKey(): Buffer {
  const seed =
    process.env.JWT_SECRET?.trim() ||
    process.env.CSRF_SECRET?.trim() ||
    process.env.DATABASE_URL?.trim() ||
    "jupiter-default-vault-seed";
  return crypto.createHash("sha256").update(seed, "utf8").digest();
}

export function encryptSecretValue(plaintext: string): string {
  const clean = plaintext.trim();
  if (!clean) return "";
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", deriveVaultKey(), iv);
  const encrypted = Buffer.concat([
    cipher.update(clean, "utf8"),
    cipher.final(),
  ]);
  const tag = cipher.getAuthTag();
  return `enc:v1:${iv.toString("base64")}:${tag.toString("base64")}:${encrypted.toString("base64")}`;
}

export function decryptSecretValue(stored: unknown): string {
  if (typeof stored !== "string" || !stored.trim()) return "";
  const raw = stored.trim();
  if (!raw.startsWith("enc:v1:")) {
    return raw;
  }
  const parts = raw.split(":");
  if (parts.length !== 5) return "";
  try {
    const iv = Buffer.from(parts[2], "base64");
    const tag = Buffer.from(parts[3], "base64");
    const ciphertext = Buffer.from(parts[4], "base64");
    const decipher = crypto.createDecipheriv("aes-256-gcm", deriveVaultKey(), iv);
    decipher.setAuthTag(tag);
    const decrypted = Buffer.concat([
      decipher.update(ciphertext),
      decipher.final(),
    ]);
    return decrypted.toString("utf8").trim();
  } catch {
    return "";
  }
}

export function maskSecretValue(secret: string): string {
  const s = secret.trim();
  if (!s) return "";
  if (s.length <= 10) return "••••••••";
  return `${s.slice(0, 8)}••••••••${s.slice(-4)}`;
}

export function clearPapiConfigCache(): void {
  globalForPapiCache.papiSecretsCache = undefined;
}

async function readDbPapiSecrets(): Promise<Omit<CachedDbPapiSecrets, "expiresAt">> {
  const now = Date.now();
  const cached = globalForPapiCache.papiSecretsCache;
  if (cached && cached.expiresAt > now) {
    return cached;
  }

  // Avoid DB lookup during unit tests without a live DB unless DATABASE_URL is explicitly configured
  if (process.env.VITEST === "true" && !process.env.PAPI_ALLOW_DB_IN_TEST) {
    return { apiKey: "", webhookSecret: "", baseUrl: "", enabled: null };
  }

  try {
    const rows = await prisma.siteSetting.findMany({
      where: {
        group: PAYMENT_SECRETS_GROUP,
        key: { in: [KEY_API, KEY_WEBHOOK, KEY_BASE_URL, KEY_ENABLED] },
      },
    });

    let apiKey = "";
    let webhookSecret = "";
    let baseUrl = "";
    let enabled: boolean | null = null;

    for (const row of rows) {
      if (row.key === KEY_API) apiKey = decryptSecretValue(row.value);
      else if (row.key === KEY_WEBHOOK)
        webhookSecret = decryptSecretValue(row.value);
      else if (row.key === KEY_BASE_URL && typeof row.value === "string")
        baseUrl = row.value.trim();
      else if (row.key === KEY_ENABLED && typeof row.value === "boolean")
        enabled = row.value;
    }

    globalForPapiCache.papiSecretsCache = {
      expiresAt: now + 10_000,
      apiKey,
      webhookSecret,
      baseUrl,
      enabled,
    };

    return { apiKey, webhookSecret, baseUrl, enabled };
  } catch {
    return { apiKey: "", webhookSecret: "", baseUrl: "", enabled: null };
  }
}

export async function getEffectivePapiConfig(): Promise<EffectivePapiConfig> {
  const envApiKey = process.env.PAPI_API_KEY?.trim() ?? "";
  const envWebhookSecret = process.env.PAPI_WEBHOOK_SECRET?.trim() ?? "";
  const envBaseUrl = process.env.PAPI_API_BASE_URL?.trim() ?? "";
  const envEnabledRaw = process.env.PAPI_ENABLED?.trim().toLowerCase();

  // If env already has both keys, avoid unnecessary DB roundtrip
  const db =
    envApiKey && envWebhookSecret
      ? { apiKey: "", webhookSecret: "", baseUrl: "", enabled: null }
      : await readDbPapiSecrets();

  const enabled =
    envEnabledRaw === "false"
      ? false
      : envEnabledRaw === "true"
      ? true
      : db.enabled ?? true;

  const apiKey = envApiKey || db.apiKey;
  const webhookSecret = envWebhookSecret || db.webhookSecret;
  const baseUrl = (
    envBaseUrl ||
    db.baseUrl ||
    "https://app.papi.mg/engine/api"
  ).replace(/\/+$/, "");

  const source: EffectivePapiConfig["source"] = envApiKey
    ? "env"
    : db.apiKey
    ? "database"
    : "none";

  return {
    enabled,
    apiKey,
    webhookSecret,
    baseUrl,
    source,
  };
}

export async function getMaskedPapiConfigSummary(): Promise<MaskedPapiConfigSummary> {
  const cfg = await getEffectivePapiConfig();
  return {
    enabled: cfg.enabled,
    baseUrl: cfg.baseUrl,
    apiKeyConfigured: Boolean(cfg.apiKey),
    apiKeyMasked: maskSecretValue(cfg.apiKey),
    webhookSecretConfigured: Boolean(cfg.webhookSecret),
    webhookSecretMasked: maskSecretValue(cfg.webhookSecret),
    source: cfg.source,
  };
}

export async function savePapiConfigToDb(input: {
  apiKey?: string;
  webhookSecret?: string;
  baseUrl?: string;
  enabled?: boolean;
}): Promise<MaskedPapiConfigSummary> {
  const ops: Promise<unknown>[] = [];

  if (typeof input.apiKey === "string" && input.apiKey.trim().length > 0) {
    const encrypted = encryptSecretValue(input.apiKey.trim());
    ops.push(
      prisma.siteSetting.upsert({
        where: { key: KEY_API },
        update: { value: encrypted, group: PAYMENT_SECRETS_GROUP },
        create: { key: KEY_API, value: encrypted, group: PAYMENT_SECRETS_GROUP },
      })
    );
  }

  if (
    typeof input.webhookSecret === "string" &&
    input.webhookSecret.trim().length > 0
  ) {
    const encrypted = encryptSecretValue(input.webhookSecret.trim());
    ops.push(
      prisma.siteSetting.upsert({
        where: { key: KEY_WEBHOOK },
        update: { value: encrypted, group: PAYMENT_SECRETS_GROUP },
        create: {
          key: KEY_WEBHOOK,
          value: encrypted,
          group: PAYMENT_SECRETS_GROUP,
        },
      })
    );
  }

  if (typeof input.baseUrl === "string" && input.baseUrl.trim().length > 0) {
    const cleanUrl = input.baseUrl.trim().replace(/\/+$/, "");
    ops.push(
      prisma.siteSetting.upsert({
        where: { key: KEY_BASE_URL },
        update: { value: cleanUrl, group: PAYMENT_SECRETS_GROUP },
        create: {
          key: KEY_BASE_URL,
          value: cleanUrl,
          group: PAYMENT_SECRETS_GROUP,
        },
      })
    );
  }

  if (typeof input.enabled === "boolean") {
    ops.push(
      prisma.siteSetting.upsert({
        where: { key: KEY_ENABLED },
        update: { value: input.enabled, group: PAYMENT_SECRETS_GROUP },
        create: {
          key: KEY_ENABLED,
          value: input.enabled,
          group: PAYMENT_SECRETS_GROUP,
        },
      })
    );
  }

  await Promise.all(ops);
  clearPapiConfigCache();
  return getMaskedPapiConfigSummary();
}
