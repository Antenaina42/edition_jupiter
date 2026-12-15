import crypto from "crypto";
import type {
  PaymentInitiationInput,
  PaymentInitiationResult,
  PaymentMethodType,
  PaymentProvider,
  WebhookVerificationResult,
} from "./types";

export class OrangeMoneyProvider implements PaymentProvider {
  readonly name = "ORANGE_MONEY" as const;

  isAvailable(): boolean {
    return (
      (process.env.ORANGE_MONEY_DIRECT_ENABLED ?? "false").toLowerCase() === "true" &&
      Boolean(process.env.ORANGE_MONEY_CLIENT_ID) &&
      Boolean(process.env.ORANGE_MONEY_CLIENT_SECRET) &&
      Boolean(process.env.ORANGE_MONEY_MERCHANT_KEY)
    );
  }

  supportsMethod(method: PaymentMethodType): boolean {
    return method === "ORANGE_MONEY";
  }

  private get baseUrl(): string {
    return "https://api.orange.com/orange-money-webpay/mg/v1";
  }

  async initiate(input: PaymentInitiationInput): Promise<PaymentInitiationResult> {
    if (!this.isAvailable()) {
      throw new Error(
        "L'API directe Orange Money n'est pas configurée. Utilisez Papi ou renseignez les clés Orange Money."
      );
    }

    const auth = Buffer.from(
      `${process.env.ORANGE_MONEY_CLIENT_ID}:${process.env.ORANGE_MONEY_CLIENT_SECRET}`
    ).toString("base64");

    const tokenRes = await fetch("https://api.orange.com/oauth/v3/token", {
      method: "POST",
      headers: {
        Authorization: `Basic ${auth}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: "grant_type=client_credentials",
    });

    const tokenJson = (await tokenRes.json().catch(() => ({}))) as {
      access_token?: string;
    };
    if (!tokenRes.ok || !tokenJson.access_token) {
      throw new Error("Échec authentification OAuth Orange Money");
    }

    const payload = {
      merchant_key: process.env.ORANGE_MONEY_MERCHANT_KEY!,
      currency: process.env.ORANGE_MONEY_ENV === "production" ? "MGA" : "OUV",
      order_id: input.transactionRef,
      amount: input.amountMinor,
      return_url: input.successUrl,
      cancel_url: input.failureUrl,
      notif_url: input.notificationUrl,
      lang: "fr",
      reference: input.orderNumber,
    };

    const res = await fetch(`${this.baseUrl}/webpayment`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${tokenJson.access_token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    const json = (await res.json().catch(() => ({}))) as Record<string, unknown>;
    if (!res.ok) {
      throw new Error(`Erreur Orange Money (${res.status})`);
    }

    return {
      provider: this.name,
      status: "PENDING",
      transactionRef: input.transactionRef,
      providerRef: (json.pay_token as string) || undefined,
      checkoutUrl: (json.payment_url as string) || undefined,
      requiresPhoneConfirmation: true,
      instructions:
        "Validez votre paiement Orange Money via le portail sécurisé ou la notification mobile.",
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

    const secret = process.env.ORANGE_MONEY_WEBHOOK_SECRET?.trim();
    const sig = headers.get("x-orange-signature") || "";
    if (!secret || !sig) {
      return {
        valid: false,
        provider: this.name,
        reason: "Signature ou secret Orange Money manquant",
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
        reason: "Signature Orange Money invalide",
        rawPayload: payload,
      };
    }

    const statusStr = String(payload.status || "").toUpperCase();
    return {
      valid: true,
      provider: this.name,
      eventId: (payload.txnid as string) || (payload.notif_token as string),
      transactionRef: (payload.order_id as string) || undefined,
      providerRef: (payload.txnid as string) || undefined,
      status: statusStr === "SUCCESS" ? "SUCCESS" : statusStr === "FAILED" ? "FAILED" : "PENDING",
      rawPayload: payload,
    };
  }
}
