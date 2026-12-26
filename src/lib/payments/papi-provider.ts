import crypto from "crypto";
import type {
  PaymentInitiationInput,
  PaymentInitiationResult,
  PaymentMethodType,
  PaymentProvider,
  UnifiedPaymentStatus,
  WebhookVerificationResult,
} from "./types";
import { validateMalagasyPhone } from "../validation";
import {
  getEffectivePapiConfig,
  type EffectivePapiConfig,
} from "./papi-config";

function mapPapiMethod(method: PaymentMethodType): string {
  switch (method) {
    case "MVOLA":
      return "MVOLA";
    case "ORANGE_MONEY":
      return "ORANGE_MONEY";
    case "AIRTEL_MONEY":
      return "AIRTEL_MONEY";
    case "CARD_HOSTED":
      return "BRED";
    default:
      throw new Error(`Méthode non supportée par Papi : ${method}`);
  }
}

function mapPapiStatus(status?: string): UnifiedPaymentStatus {
  const normalized = (status ?? "").toUpperCase();
  if (
    normalized === "SUCCESS" ||
    normalized === "SUCCEEDED" ||
    normalized === "PAID" ||
    normalized === "COMPLETED"
  ) {
    return "SUCCESS";
  }
  if (
    normalized === "FAILED" ||
    normalized === "ERROR" ||
    normalized === "REJECTED"
  ) {
    return "FAILED";
  }
  if (
    normalized === "CANCELLED" ||
    normalized === "CANCELED" ||
    normalized === "EXPIRED"
  ) {
    return "CANCELLED";
  }
  if (normalized === "REFUNDED") {
    return "REFUNDED";
  }
  return "PENDING";
}

function isHttpsUrl(url?: string): boolean {
  return Boolean(url && /^https:\/\//i.test(url.trim()));
}

function formatPapiInternationalPhone(rawPhone?: string): string | undefined {
  if (!rawPhone) return undefined;
  const normalized = validateMalagasyPhone(rawPhone);
  if (/^0\d{9}$/.test(normalized)) {
    return `+261${normalized.slice(1)}`;
  }
  return normalized;
}

function timingSafeHexEqual(expectedHex: string, receivedHex: string): boolean {
  const a = expectedHex.trim().toLowerCase();
  const b = receivedHex.trim().toLowerCase();
  if (!a || a.length !== b.length) return false;
  try {
    return crypto.timingSafeEqual(
      Buffer.from(a, "utf8"),
      Buffer.from(b, "utf8")
    );
  } catch {
    return false;
  }
}

export class PapiProvider implements PaymentProvider {
  readonly name = "PAPI" as const;

  private get envApiKey(): string {
    return process.env.PAPI_API_KEY?.trim() ?? "";
  }

  isAvailable(): boolean {
    const enabled = (process.env.PAPI_ENABLED ?? "true").toLowerCase() === "true";
    return enabled && Boolean(this.envApiKey);
  }

  async isAvailableAsync(): Promise<boolean> {
    const cfg = await getEffectivePapiConfig();
    return cfg.enabled && Boolean(cfg.apiKey);
  }

  isEnabledInConfig(): boolean {
    return (process.env.PAPI_ENABLED ?? "true").toLowerCase() === "true";
  }

  supportsMethod(method: PaymentMethodType): boolean {
    return (
      method === "MVOLA" ||
      method === "ORANGE_MONEY" ||
      method === "AIRTEL_MONEY" ||
      method === "CARD_HOSTED"
    );
  }

  async initiate(input: PaymentInitiationInput): Promise<PaymentInitiationResult> {
    const cfg = await getEffectivePapiConfig();
    if (!cfg.enabled || !cfg.apiKey) {
      throw new Error(
        "Passerelle Papi non configurée : renseignez PAPI_API_KEY dans les variables serveur ou dans /admin/parametres."
      );
    }

    if (input.currency !== "MGA") {
      throw new Error("Papi accepte uniquement la devise MGA (Ariary).");
    }

    if (input.amountMinor < 300) {
      throw new Error("Le montant minimum accepté par Papi est de 300 MGA.");
    }

    // Hosted Checkout (/payment-links) is required for bank cards (BRED/Visa/MasterCard)
    // and recommended for Orange Money so the customer enters their #144*3*3# temporary OTP
    // seamlessly on Papi's official checkout screen.
    if (input.method === "CARD_HOSTED" || input.method === "ORANGE_MONEY") {
      const papiProvider = mapPapiMethod(input.method);
      const formattedPayerPhone = formatPapiInternationalPhone(
        input.payerPhone || input.customerPhone
      );

      const linkPayload: Record<string, unknown> = {
        amount: input.amountMinor,
        reference: input.transactionRef,
        clientName: input.customerName.slice(0, 255),
        payerEmail: input.customerEmail,
        ...(formattedPayerPhone ? { payerPhone: formattedPayerPhone } : {}),
        description: input.description.slice(0, 255),
        successUrl: input.successUrl,
        failureUrl: input.failureUrl,
        ...(isHttpsUrl(input.notificationUrl)
          ? { notificationUrl: input.notificationUrl }
          : {}),
        validDuration: 2, // 2 hours per docs.papi.mg
        provider: papiProvider,
      };

      const res = await fetch(`${cfg.baseUrl}/payment-links`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Token: cfg.apiKey,
        },
        body: JSON.stringify(linkPayload),
      });

      const json = (await res.json().catch(() => ({}))) as Record<
        string,
        unknown
      >;
      if (!res.ok) {
        const message =
          (json.message as string) ||
          (json.error as string) ||
          `Erreur Papi Hosted Checkout (${res.status})`;
        throw new Error(message);
      }

      const dataObj = json.data as Record<string, unknown> | undefined;
      const checkoutUrl =
        (json.paymentLink as string) ||
        (json.url as string) ||
        (json.checkoutUrl as string) ||
        (dataObj?.paymentLink as string | undefined);

      return {
        provider: this.name,
        status: "PENDING",
        transactionRef: input.transactionRef,
        providerRef:
          (json.paymentReference as string) ||
          (dataObj?.paymentReference as string) ||
          (json.id as string) ||
          undefined,
        checkoutUrl,
        requiresPhoneConfirmation: false,
        instructions:
          input.method === "ORANGE_MONEY"
            ? "Vous allez être redirigé vers la page sécurisée Papi.mg pour valider votre paiement Orange Money (#144*3*3#)."
            : "Vous allez être redirigé vers la page sécurisée Hosted Checkout Papi.mg pour finaliser le paiement par carte Visa / MasterCard.",
        rawRequest: linkPayload,
        rawResponse: json,
      };
    }

    // Direct Mobile Money API: POST /engine/api/v1/payments (MVola & Airtel Money)
    const phone = validateMalagasyPhone(input.payerPhone || input.customerPhone);
    const mmPayload: Record<string, unknown> = {
      paymentMethod: mapPapiMethod(input.method),
      amount: input.amountMinor,
      currency: "MGA",
      reference: input.transactionRef,
      description: input.description.slice(0, 255),
      ...(isHttpsUrl(input.notificationUrl)
        ? { notificationUrl: input.notificationUrl }
        : {}),
      clientName: input.customerName.slice(0, 255),
      payerEmail: input.customerEmail,
      phoneNumber: phone,
    };

    const res = await fetch(`${cfg.baseUrl}/v1/payments`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Token: cfg.apiKey,
      },
      body: JSON.stringify(mmPayload),
    });

    const json = (await res.json().catch(() => ({}))) as Record<
      string,
      unknown
    >;
    if (!res.ok) {
      const message =
        (json.message as string) ||
        (json.error as string) ||
        `Erreur Papi Mobile Money (${res.status})`;
      throw new Error(message);
    }

    const dataObj = json.data as Record<string, unknown> | undefined;

    return {
      provider: this.name,
      status: mapPapiStatus(
        (json.paymentStatus as string | undefined) ||
          (dataObj?.paymentStatus as string | undefined)
      ),
      transactionRef: input.transactionRef,
      providerRef:
        (json.paymentReference as string) ||
        (dataObj?.paymentReference as string) ||
        (json.reference as string) ||
        (json.id as string) ||
        undefined,
      requiresPhoneConfirmation: true,
      instructions:
        "Une demande de confirmation vient d'être envoyée sur votre téléphone. Veuillez saisir votre code secret pour valider le paiement.",
      rawRequest: mmPayload,
      rawResponse: json,
    };
  }

  /**
   * Authoritative server-to-server lookup against Papi API using Token: PAPI_API_KEY.
   */
  async fetchAuthoritativeStatus(
    reference: string,
    preferHostedLink = false,
    overrideConfig?: EffectivePapiConfig
  ): Promise<{
    found: boolean;
    status?: UnifiedPaymentStatus;
    amountMinor?: number;
    currency?: string;
    providerRef?: string;
    transactionRef?: string;
    rawPayload?: Record<string, unknown>;
  }> {
    const cfg = overrideConfig ?? (await getEffectivePapiConfig());
    if (!cfg.apiKey || !reference) {
      return { found: false };
    }

    const endpoints = preferHostedLink
      ? [
          `${cfg.baseUrl}/payment-links/${encodeURIComponent(reference)}`,
          `${cfg.baseUrl}/v1/payments/${encodeURIComponent(reference)}`,
        ]
      : [
          `${cfg.baseUrl}/v1/payments/${encodeURIComponent(reference)}`,
          `${cfg.baseUrl}/payment-links/${encodeURIComponent(reference)}`,
        ];

    for (const endpoint of endpoints) {
      try {
        const res = await fetch(endpoint, {
          method: "GET",
          headers: {
            Accept: "application/json",
            Token: cfg.apiKey,
          },
          cache: "no-store",
        });
        if (!res.ok) continue;

        const json = (await res.json().catch(() => null)) as
          | Record<string, unknown>
          | null;
        if (!json) continue;

        const dataObj =
          (json.data as Record<string, unknown> | undefined) ?? json;
        const rawStatus =
          (dataObj.paymentStatus as string | undefined) ||
          (dataObj.status as string | undefined) ||
          (json.paymentStatus as string | undefined);

        if (!rawStatus) continue;

        const rawAmount = dataObj.amount ?? json.amount;
        const amountMinor =
          typeof rawAmount === "number"
            ? Math.round(rawAmount)
            : typeof rawAmount === "string"
            ? parseInt(rawAmount, 10)
            : undefined;

        return {
          found: true,
          status: mapPapiStatus(rawStatus),
          amountMinor:
            amountMinor !== undefined && Number.isFinite(amountMinor)
              ? amountMinor
              : undefined,
          currency: (dataObj.currency as string) || "MGA",
          providerRef:
            (dataObj.paymentReference as string) ||
            (json.paymentReference as string) ||
            undefined,
          transactionRef:
            (dataObj.merchantReference as string) ||
            (dataObj.merchantPaymentReference as string) ||
            (dataObj.reference as string) ||
            reference,
          rawPayload: json,
        };
      } catch {
        // Try next endpoint
      }
    }

    return { found: false };
  }

  private verifySignatureHeader(
    rawBody: string,
    signatureHeader: string,
    webhookSecret: string
  ): boolean {
    const trimmed = signatureHeader.trim();
    if (!trimmed || !webhookSecret) return false;

    // 1. Official Papi format: "t=<timestamp>,v1=<hex>[,v1=<rotated_hex>]"
    if (trimmed.includes("t=") && trimmed.includes("v1=")) {
      const parts = trimmed.split(",").map((p) => p.trim());
      const tPart = parts.find((p) => p.startsWith("t="));
      const v1Parts = parts.filter((p) => p.startsWith("v1="));
      if (!tPart || v1Parts.length === 0) return false;

      const timestamp = tPart.slice(2).trim();
      if (!timestamp) return false;

      const signedPayload = `${timestamp}.${rawBody}`;
      const expectedHex = crypto
        .createHmac("sha256", webhookSecret)
        .update(signedPayload, "utf8")
        .digest("hex");

      return v1Parts.some((p) => timingSafeHexEqual(expectedHex, p.slice(3)));
    }

    // 2. Fallback raw hex or "sha256=<hex>" over rawBody
    const cleanSignature = trimmed.replace(/^sha256=/i, "").trim();
    const expectedHex = crypto
      .createHmac("sha256", webhookSecret)
      .update(rawBody, "utf8")
      .digest("hex");

    return timingSafeHexEqual(expectedHex, cleanSignature);
  }

  async verifyWebhook(
    rawBody: string,
    headers: Headers
  ): Promise<WebhookVerificationResult> {
    let payload: Record<string, unknown>;
    try {
      payload = JSON.parse(rawBody) as Record<string, unknown>;
    } catch {
      return {
        valid: false,
        provider: this.name,
        reason: "Corps JSON webhook invalide",
      };
    }

    const cfg = await getEffectivePapiConfig();

    const transactionRef =
      (payload.merchantReference as string) ||
      (payload.merchantPaymentReference as string) ||
      (payload.reference as string) ||
      undefined;

    const providerRef = (payload.paymentReference as string) || undefined;

    if (cfg.webhookSecret) {
      const signatureHeader =
        headers.get("x-papi-signature") || headers.get("X-Papi-Signature") || "";
      if (!signatureHeader) {
        return {
          valid: false,
          provider: this.name,
          reason: "En-tête X-Papi-Signature absent",
          rawPayload: payload,
        };
      }

      if (!this.verifySignatureHeader(rawBody, signatureHeader, cfg.webhookSecret)) {
        return {
          valid: false,
          provider: this.name,
          reason: "Signature HMAC-SHA256 invalide",
          rawPayload: payload,
        };
      }

      const status = mapPapiStatus(
        (payload.paymentStatus as string | undefined) ||
          (payload.status as string | undefined)
      );
      const amountMinor =
        typeof payload.amount === "number"
          ? Math.round(payload.amount)
          : typeof payload.amount === "string"
          ? parseInt(payload.amount, 10)
          : undefined;

      return {
        valid: true,
        provider: this.name,
        eventId: providerRef || transactionRef,
        transactionRef,
        providerRef,
        status,
        amountMinor:
          amountMinor !== undefined && Number.isFinite(amountMinor)
            ? amountMinor
            : undefined,
        currency: (payload.currency as string) || "MGA",
        rawPayload: payload,
      };
    }

    const lookupRef = providerRef || transactionRef;
    if (cfg.apiKey && lookupRef) {
      const remote = await this.fetchAuthoritativeStatus(lookupRef, false, cfg);
      if (remote.found && remote.status) {
        return {
          valid: true,
          provider: this.name,
          eventId: remote.providerRef || providerRef || transactionRef,
          transactionRef: transactionRef || remote.transactionRef,
          providerRef: remote.providerRef || providerRef,
          status: remote.status,
          amountMinor: remote.amountMinor,
          currency: remote.currency || "MGA",
          rawPayload: remote.rawPayload ?? payload,
        };
      }
    }

    return {
      valid: false,
      provider: this.name,
      reason:
        "PAPI_WEBHOOK_SECRET manquant côté serveur et vérification distante impossible",
      rawPayload: payload,
    };
  }
}
