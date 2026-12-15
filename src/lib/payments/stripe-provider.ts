import Stripe from "stripe";
import type {
  PaymentInitiationInput,
  PaymentInitiationResult,
  PaymentMethodType,
  PaymentProvider,
  WebhookVerificationResult,
} from "./types";

const STRIPE_INELIGIBLE_COUNTRIES = new Set(["MG", "MDG", "MADAGASCAR"]);

export class StripeProvider implements PaymentProvider {
  readonly name = "STRIPE" as const;

  private get secretKey(): string {
    return process.env.STRIPE_SECRET_KEY?.trim() ?? "";
  }

  private get webhookSecret(): string {
    return process.env.STRIPE_WEBHOOK_SECRET?.trim() ?? "";
  }

  private get merchantCountry(): string {
    return (process.env.STRIPE_MERCHANT_COUNTRY?.trim() ?? "").toUpperCase();
  }

  /**
   * Stripe n'autorise pas l'ouverture directe de comptes marchands standard pour Madagascar.
   * Ce module reste strictement désactivé tant qu'une entité légale éligible n'est pas configurée.
   */
  isAvailable(): boolean {
    const enabled = (process.env.STRIPE_ENABLED ?? "false").toLowerCase() === "true";
    if (!enabled) return false;
    if (!this.merchantCountry || STRIPE_INELIGIBLE_COUNTRIES.has(this.merchantCountry)) {
      return false;
    }
    return Boolean(this.secretKey);
  }

  supportsMethod(method: PaymentMethodType): boolean {
    return method === "STRIPE_CARD";
  }

  private getClient(): Stripe {
    if (!this.isAvailable()) {
      throw new Error(
        "Stripe est désactivé : la création d'un compte marchand direct à Madagascar n'est pas prise en charge par Stripe. Utilisez Hosted Checkout Papi ou configurez une entité légale éligible."
      );
    }
    return new Stripe(this.secretKey);
  }

  async initiate(input: PaymentInitiationInput): Promise<PaymentInitiationResult> {
    const stripe = this.getClient();

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      customer_email: input.customerEmail,
      client_reference_id: input.transactionRef,
      metadata: {
        orderId: input.orderId,
        orderNumber: input.orderNumber,
        transactionRef: input.transactionRef,
      },
      line_items: [
        {
          price_data: {
            currency: input.currency.toLowerCase(),
            product_data: {
              name: `Commande ${input.orderNumber} — Maison d'Édition Jupiter`,
              description: input.description.slice(0, 200),
            },
            // MGA is a zero-decimal currency in Stripe
            unit_amount: input.amountMinor,
          },
          quantity: 1,
        },
      ],
      success_url: input.successUrl,
      cancel_url: input.failureUrl,
    });

    return {
      provider: this.name,
      status: "PENDING",
      transactionRef: input.transactionRef,
      providerRef: session.id,
      checkoutUrl: session.url ?? undefined,
      requiresPhoneConfirmation: false,
      instructions:
        "Redirection vers Stripe Checkout pour le règlement sécurisé par carte bancaire.",
      rawResponse: { sessionId: session.id, url: session.url },
    };
  }

  async verifyWebhook(
    rawBody: string,
    headers: Headers
  ): Promise<WebhookVerificationResult> {
    if (!this.isAvailable() || !this.webhookSecret) {
      return {
        valid: false,
        provider: this.name,
        reason: "Module Stripe désactivé ou STRIPE_WEBHOOK_SECRET manquant",
      };
    }

    const signature = headers.get("stripe-signature");
    if (!signature) {
      return {
        valid: false,
        provider: this.name,
        reason: "En-tête stripe-signature absent",
      };
    }

    try {
      const stripe = this.getClient();
      const event = stripe.webhooks.constructEvent(
        rawBody,
        signature,
        this.webhookSecret
      );

      if (event.type === "checkout.session.completed") {
        const session = event.data.object as Stripe.Checkout.Session;
        return {
          valid: true,
          provider: this.name,
          eventId: event.id,
          transactionRef:
            session.metadata?.transactionRef ??
            session.client_reference_id ??
            undefined,
          providerRef: session.id,
          status: session.payment_status === "paid" ? "SUCCESS" : "PENDING",
          amountMinor: session.amount_total ?? undefined,
          currency: session.currency?.toUpperCase() ?? "MGA",
          rawPayload: event as unknown as Record<string, unknown>,
        };
      }

      if (
        event.type === "checkout.session.expired" ||
        event.type === "payment_intent.payment_failed"
      ) {
        const obj = event.data.object as {
          id?: string;
          client_reference_id?: string | null;
          metadata?: Record<string, string>;
        };
        return {
          valid: true,
          provider: this.name,
          eventId: event.id,
          transactionRef: obj.metadata?.transactionRef ?? obj.client_reference_id ?? undefined,
          providerRef: obj.id,
          status: event.type === "checkout.session.expired" ? "CANCELLED" : "FAILED",
          rawPayload: event as unknown as Record<string, unknown>,
        };
      }

      if (event.type === "charge.refunded") {
        const charge = event.data.object as Stripe.Charge;
        return {
          valid: true,
          provider: this.name,
          eventId: event.id,
          transactionRef: charge.metadata?.transactionRef,
          providerRef: charge.id,
          status: "REFUNDED",
          rawPayload: event as unknown as Record<string, unknown>,
        };
      }

      return {
        valid: true,
        provider: this.name,
        eventId: event.id,
        status: "PENDING",
        rawPayload: event as unknown as Record<string, unknown>,
      };
    } catch (err) {
      return {
        valid: false,
        provider: this.name,
        reason: err instanceof Error ? err.message : "Signature Stripe invalide",
      };
    }
  }

  async refund(paymentIntentId: string, amountMinor?: number) {
    const stripe = this.getClient();
    return stripe.refunds.create({
      payment_intent: paymentIntentId,
      amount: amountMinor,
    });
  }
}
