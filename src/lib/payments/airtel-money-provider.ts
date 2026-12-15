import crypto from "crypto";
import type {
  PaymentInitiationInput,
  PaymentInitiationResult,
  PaymentMethodType,
  PaymentProvider,
  WebhookVerificationResult,
} from "./types";
import { validateMalagasyPhone } from "../validation";

export class AirtelMoneyProvider implements PaymentProvider {
  readonly name = "AIRTEL_MONEY" as const;

  isAvailable(): boolean {
    return (
      (process.env.AIRTEL_MONEY_DIRECT_ENABLED ?? "false").toLowerCase() === "true" &&
      Boolean(process.env.AIRTEL_MONEY_CLIENT_ID) &&
      Boolean(process.env.AIRTEL_MONEY_CLIENT_SECRET)
    );
  }

  supportsMethod(method: PaymentMethodType): boolean {
    return method === "AIRTEL_MONEY";
  }

  private get baseUrl(): string {
    return process.env.AIRTEL_MONEY_ENV === "production"
      ? "https://openapi.airtel.africa"
      : "https://openapiuat.airtel.africa";
  }

  async initiate(input: PaymentInitiationInput): Promise<PaymentInitiationResult> {
    if (!this.isAvailable()) {
      throw new Error(
        "L'API directe Airtel Money n'est pas configurée. Utilisez Papi ou renseignez les clés Airtel Money."
      );
    }

    const tokenRes = await fetch(`${this.baseUrl}/auth/oauth2/token`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        client_id: process.env.AIRTEL_MONEY_CLIENT_ID,
        client_secret: process.env.AIRTEL_MONEY_CLIENT_SECRET,
        grant_type: "client_credentials",
      }),
    });

    const tokenJson = (await tokenRes.json().catch(() => ({}))) as {
      access_token?: string;
    };
    if (!tokenRes.ok || !tokenJson.access_token) {
      throw new Error("Échec authentification OAuth Airtel Money");
    }

    const phone = validateMalagasyPhone(input.payerPhone || input.customerPhone).replace(
      /^0/,
      ""
    );

    const payload = {
      reference: input.description.slice(0, 64),
      subscriber: {
        country: "MG",
        currency: "MGA",
        msisdn: phone,
      },
      transaction: {
        amount: input.amountMinor,
        country: "MG",
        currency: "MGA",
        id: input.transactionRef,
      },
    };

    const res = await fetch(`${this.baseUrl}/merchant/v1/payments/`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${tokenJson.access_token}`,
        "Content-Type": "application/json",
        "X-Country": "MG",
        "X-Currency": "MGA",
      },
      body: JSON.stringify(payload),
    });

    const json = (await res.json().catch(() => ({}))) as Record<string, unknown>;
    if (!res.ok) {
      throw new Error(`Erreur Airtel Money (${res.status})`);
    }

    return {
      provider: this.name,
      status: "PENDING",
      transactionRef: input.transactionRef,
      providerRef:
        ((json.data as Record<string, unknown> | undefined)?.transaction as Record<string, unknown> | undefined)
          ?.id as string | undefined,
      requiresPhoneConfirmation: true,
      instructions:
        "Veuillez valider la demande de paiement Airtel Money sur votre téléphone.",
      rawRequest: payload,
      rawResponse: json,
    };
  }

  async verifyWebhook(
    rawBody: string,
    headers: Headers
  ): Promise<WebhookVerificationResult> {
    let payload: Record<string, unknown>;
    try {
      payload = JSON.parse(rawBody) as Record<string, unknown>;
    } catch {
      return { valid: false, provider: this.name, reason: "JSON invalide" };
    }

    const secret = process.env.AIRTEL_MONEY_WEBHOOK_SECRET?.trim();
    const sig = headers.get("x-airtel-signature") || "";
    if (!secret || !sig) {
      return {
        valid: false,
        provider: this.name,
        reason: "Signature ou secret Airtel Money manquant",
        rawPayload: payload,
      };
    }

    const expected = crypto.createHmac("sha256", secret).update(rawBody).digest("hex");
    if (
      sig.length !== expected.length ||
      !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))
    ) {
      return {
        valid: false,
        provider: this.name,
        reason: "Signature Airtel Money invalide",
        rawPayload: payload,
      };
    }

    const tx = (payload.transaction ?? payload) as Record<string, unknown>;
    const code = String(tx.status_code || tx.status || "").toUpperCase();
    return {
      valid: true,
      provider: this.name,
      eventId: (tx.airtel_money_id as string) || (tx.id as string),
      transactionRef: (tx.id as string) || undefined,
      providerRef: (tx.airtel_money_id as string) || undefined,
      status: code === "TS" || code === "SUCCESS" ? "SUCCESS" : code === "TF" || code === "FAILED" ? "FAILED" : "PENDING",
      rawPayload: payload,
    };
  }
}
