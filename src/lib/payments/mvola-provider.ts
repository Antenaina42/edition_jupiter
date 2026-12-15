import crypto from "crypto";
import type {
  PaymentInitiationInput,
  PaymentInitiationResult,
  PaymentMethodType,
  PaymentProvider,
  WebhookVerificationResult,
} from "./types";
import { validateMalagasyPhone } from "../validation";

/**
 * Adaptateur direct MVola Merchant API (utilisable lorsque MVOLA_DIRECT_ENABLED=true,
 * sinon les paiements MVola sont orchestrés via la passerelle unifiée Papi).
 */
export class MvolaProvider implements PaymentProvider {
  readonly name = "MVOLA" as const;

  isAvailable(): boolean {
    return (
      (process.env.MVOLA_DIRECT_ENABLED ?? "false").toLowerCase() === "true" &&
      Boolean(process.env.MVOLA_CONSUMER_KEY) &&
      Boolean(process.env.MVOLA_CONSUMER_SECRET) &&
      Boolean(process.env.MVOLA_MERCHANT_NUMBER)
    );
  }

  supportsMethod(method: PaymentMethodType): boolean {
    return method === "MVOLA";
  }

  private get baseUrl(): string {
    return process.env.MVOLA_ENV === "production"
      ? "https://api.mvola.mg"
      : "https://devapi.mvola.mg";
  }

  async initiate(input: PaymentInitiationInput): Promise<PaymentInitiationResult> {
    if (!this.isAvailable()) {
      throw new Error(
        "L'API directe MVola n'est pas configurée. Activez PAPI_API_KEY ou renseignez les identifiants MVola Merchant."
      );
    }

    const consumerKey = process.env.MVOLA_CONSUMER_KEY!;
    const consumerSecret = process.env.MVOLA_CONSUMER_SECRET!;
    const merchantNumber = process.env.MVOLA_MERCHANT_NUMBER!;
    const partnerName = process.env.MVOLA_PARTNER_NAME || "Maison d'Edition Jupiter";

    const basic = Buffer.from(`${consumerKey}:${consumerSecret}`).toString("base64");
    const tokenRes = await fetch(`${this.baseUrl}/token`, {
      method: "POST",
      headers: {
        Authorization: `Basic ${basic}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: "grant_type=client_credentials&scope=EXT_INT_MVOLA_SCOPE",
    });

    const tokenJson = (await tokenRes.json().catch(() => ({}))) as {
      access_token?: string;
      error_description?: string;
    };
    if (!tokenRes.ok || !tokenJson.access_token) {
      throw new Error(tokenJson.error_description || "Échec authentification OAuth MVola");
    }

    const correlationId = crypto.randomUUID();
    const payerPhone = validateMalagasyPhone(input.payerPhone || input.customerPhone);

    const payload = {
      amount: String(input.amountMinor),
      currency: "Ar",
      descriptionText: input.description.slice(0, 50),
      requestDate: new Date().toISOString(),
      debitParty: [{ key: "msisdn", value: payerPhone }],
      creditParty: [{ key: "msisdn", value: merchantNumber }],
      metadata: [
        { key: "partnerName", value: partnerName },
        { key: "fc", value: "USD" },
        { key: "amountFc", value: "1" },
      ],
      requestingOrganisationTransactionReference: input.transactionRef,
      originalTransactionReference: input.transactionRef,
    };

    const payRes = await fetch(
      `${this.baseUrl}/mvola/mm/transactions/type/merchantpay/1.0.0/`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${tokenJson.access_token}`,
          Version: "1.0",
          "X-CorrelationID": correlationId,
          UserLanguage: "FR",
          UserAccountIdentifier: `msisdn;${merchantNumber}`,
          partnerName,
          "X-Callback-URL": input.notificationUrl,
          "Content-Type": "application/json",
          "Cache-Control": "no-cache",
        },
        body: JSON.stringify(payload),
      }
    );

    const payJson = (await payRes.json().catch(() => ({}))) as Record<string, unknown>;
    if (!payRes.ok) {
      throw new Error(
        (payJson.fault as { message?: string } | undefined)?.message ||
          `Erreur MVola (${payRes.status})`
      );
    }

    return {
      provider: this.name,
      status: "PENDING",
      transactionRef: input.transactionRef,
      providerRef: (payJson.serverCorrelationId as string) || correlationId,
      requiresPhoneConfirmation: true,
      instructions:
        "Confirmez la transaction MVola reçue sur votre téléphone en entrant votre code secret.",
      rawRequest: payload,
      rawResponse: payJson,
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

    const secret = process.env.MVOLA_WEBHOOK_SECRET?.trim();
    if (!secret) {
      return {
        valid: false,
        provider: this.name,
        reason: "MVOLA_WEBHOOK_SECRET requis pour valider la notification serveur",
        rawPayload: payload,
      };
    }

    const sig = headers.get("x-mvola-signature") || "";
    const expected = crypto.createHmac("sha256", secret).update(rawBody).digest("hex");
    if (
      !sig ||
      sig.length !== expected.length ||
      !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))
    ) {
      return {
        valid: false,
        provider: this.name,
        reason: "Signature MVola invalide",
        rawPayload: payload,
      };
    }

    const txStatus = String(payload.transactionStatus || "").toLowerCase();
    return {
      valid: true,
      provider: this.name,
      eventId: (payload.serverCorrelationId as string) || undefined,
      transactionRef:
        (payload.requestingOrganisationTransactionReference as string) || undefined,
      providerRef: (payload.transactionReference as string) || undefined,
      status: txStatus === "completed" ? "SUCCESS" : txStatus === "failed" ? "FAILED" : "PENDING",
      rawPayload: payload,
    };
  }
}
