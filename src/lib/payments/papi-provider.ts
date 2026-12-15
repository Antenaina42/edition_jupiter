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
  if (normalized === "SUCCESS" || normalized === "SUCCEEDED" || normalized === "PAID") {
    return "SUCCESS";
  }
  if (normalized === "FAILED" || normalized === "ERROR") {
    return "FAILED";
  }
  if (normalized === "CANCELLED" || normalized === "CANCELED" || normalized === "EXPIRED") {
    return "CANCELLED";
  }
  if (normalized === "REFUNDED") {
    return "REFUNDED";
  }
  return "PENDING";
}

export class PapiProvider implements PaymentProvider {
  readonly name = "PAPI" as const;

  private get apiKey(): string {
    return process.env.PAPI_API_KEY?.trim() ?? "";
  }

  private get webhookSecret(): string {
    return process.env.PAPI_WEBHOOK_SECRET?.trim() ?? "";
  }

  private get baseUrl(): string {
    return (
      process.env.PAPI_API_BASE_URL?.trim().replace(/\/+$/, "") ||
      "https://app.papi.mg/engine/api"
    );
  }

  isAvailable(): boolean {
    const enabled = (process.env.PAPI_ENABLED ?? "true").toLowerCase() === "true";
    return enabled && Boolean(this.apiKey);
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
    if (!this.apiKey) {
      throw new Error(
        "Passerelle Papi non configurée : renseignez PAPI_API_KEY dans les variables d'environnement (.env)."
      );
    }

    if (input.currency !== "MGA") {
      throw new Error("Papi accepte uniquement la devise MGA (Ariary).");
    }

    if (input.amountMinor < 300) {
      throw new Error("Le montant minimum accepté par Papi est de 300 MGA.");
    }

    // Card payments must use Papi Hosted Checkout (/payment-links) per docs.papi.mg
    if (input.method === "CARD_HOSTED") {
      const normalizedCustomerPhone = input.customerPhone
        ? validateMalagasyPhone(input.customerPhone)
        : undefined;
      const formattedPayerPhone = normalizedCustomerPhone
        ? /^0\d{9}$/.test(normalizedCustomerPhone)
          ? `+261${normalizedCustomerPhone.slice(1)}`
          : normalizedCustomerPhone
        : undefined;
      const linkPayload = {
        amount: input.amountMinor,
        reference: input.transactionRef,
        clientName: input.customerName,
        payerEmail: input.customerEmail,
        ...(formattedPayerPhone ? { payerPhone: formattedPayerPhone } : {}),
        description: input.description.slice(0, 255),
        successUrl: input.successUrl,
        failureUrl: input.failureUrl,
        notificationUrl: input.notificationUrl,
        validDuration: 2,
        provider: "BRED",
      };

      const res = await fetch(`${this.baseUrl}/payment-links`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Token: this.apiKey,
        },
        body: JSON.stringify(linkPayload),
      });

      const json = (await res.json().catch(() => ({}))) as Record<string, unknown>;
      if (!res.ok) {
        const message =
          (json.message as string) ||
          (json.error as string) ||
          `Erreur Papi Hosted Checkout (${res.status})`;
        throw new Error(message);
      }

      const checkoutUrl =
        (json.paymentLink as string) ||
        (json.url as string) ||
        (json.checkoutUrl as string) ||
        ((json.data as Record<string, unknown> | undefined)?.paymentLink as string | undefined);

      return {
        provider: this.name,
        status: "PENDING",
        transactionRef: input.transactionRef,
        providerRef: (json.paymentReference as string) || (json.id as string) || undefined,
        checkoutUrl,
        requiresPhoneConfirmation: false,
        instructions:
          "Vous allez être redirigé vers la page sécurisée Hosted Checkout Papi pour finaliser le paiement par carte.",
        rawRequest: linkPayload,
        rawResponse: json,
      };
    }

    // Direct Mobile Money API: POST /engine/api/v1/payments per docs.papi.mg
    const phone = validateMalagasyPhone(input.payerPhone || input.customerPhone);
    const mmPayload = {
      paymentMethod: mapPapiMethod(input.method),
      amount: input.amountMinor,
      currency: "MGA",
      reference: input.transactionRef,
      description: input.description.slice(0, 255),
      notificationUrl: input.notificationUrl,
      clientName: input.customerName,
      payerEmail: input.customerEmail,
      phoneNumber: phone,
    };

    const res = await fetch(`${this.baseUrl}/v1/payments`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Token: this.apiKey,
      },
      body: JSON.stringify(mmPayload),
    });

    const json = (await res.json().catch(() => ({}))) as Record<string, unknown>;
    if (!res.ok) {
      const message =
        (json.message as string) ||
        (json.error as string) ||
        `Erreur Papi Mobile Money (${res.status})`;
      throw new Error(message);
    }

    return {
      provider: this.name,
      status: mapPapiStatus(json.paymentStatus as string | undefined),
      transactionRef: input.transactionRef,
      providerRef:
        (json.paymentReference as string) ||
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

    if (!this.webhookSecret) {
      return {
        valid: false,
        provider: this.name,
        reason: "PAPI_WEBHOOK_SECRET manquant côté serveur",
        rawPayload: payload,
      };
    }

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

    const expectedHex = crypto
      .createHmac("sha256", this.webhookSecret)
      .update(rawBody, "utf8")
      .digest("hex");

    const cleanSignature = signatureHeader.replace(/^sha256=/i, "").trim();
    const expectedBuf = Buffer.from(expectedHex, "utf8");
    const receivedBuf = Buffer.from(cleanSignature, "utf8");

    if (
      expectedBuf.length !== receivedBuf.length ||
      !crypto.timingSafeEqual(expectedBuf, receivedBuf)
    ) {
      return {
        valid: false,
        provider: this.name,
        reason: "Signature HMAC-SHA256 invalide",
        rawPayload: payload,
      };
    }

    const transactionRef =
      (payload.merchantReference as string) ||
      (payload.merchantPaymentReference as string) ||
      (payload.reference as string) ||
      undefined;

    const providerRef = (payload.paymentReference as string) || undefined;
    const status = mapPapiStatus(payload.paymentStatus as string | undefined);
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
      amountMinor: Number.isFinite(amountMinor) ? amountMinor : undefined,
      currency: (payload.currency as string) || "MGA",
      rawPayload: payload,
    };
  }
}
