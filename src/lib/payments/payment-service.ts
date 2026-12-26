import { AirtelMoneyProvider } from "./airtel-money-provider";
import { MvolaProvider } from "./mvola-provider";
import { OrangeMoneyProvider } from "./orange-money-provider";
import { PapiProvider } from "./papi-provider";
import { StripeProvider } from "./stripe-provider";
import type {
  PaymentInitiationInput,
  PaymentInitiationResult,
  PaymentMethodType,
  PaymentProvider,
  PaymentProviderName,
  WebhookVerificationResult,
} from "./types";

export interface PublicPaymentMethodOption {
  method: PaymentMethodType;
  label: string;
  description: string;
  provider: PaymentProviderName;
  available: boolean;
  configured: boolean;
  requiresPhone: boolean;
  disabledReason?: string;
}

class PaymentService {
  private readonly papi = new PapiProvider();
  private readonly stripe = new StripeProvider();
  private readonly mvola = new MvolaProvider();
  private readonly orange = new OrangeMoneyProvider();
  private readonly airtel = new AirtelMoneyProvider();

  getProviderByName(name: PaymentProviderName): PaymentProvider {
    switch (name) {
      case "PAPI":
        return this.papi;
      case "STRIPE":
        return this.stripe;
      case "MVOLA":
        return this.mvola;
      case "ORANGE_MONEY":
        return this.orange;
      case "AIRTEL_MONEY":
        return this.airtel;
    }
  }

  resolveProviderForMethod(method: PaymentMethodType): PaymentProvider {
    if (method === "STRIPE_CARD") {
      return this.stripe;
    }
    if (method === "MVOLA" && this.mvola.isAvailable()) {
      return this.mvola;
    }
    if (method === "ORANGE_MONEY" && this.orange.isAvailable()) {
      return this.orange;
    }
    if (method === "AIRTEL_MONEY" && this.airtel.isAvailable()) {
      return this.airtel;
    }
    return this.papi;
  }

  async isProviderAvailableAsync(method: PaymentMethodType): Promise<boolean> {
    const provider = this.resolveProviderForMethod(method);
    if (provider === this.papi) {
      return this.papi.isAvailableAsync();
    }
    return provider.isAvailable();
  }

  private buildPaymentMethodOptions(papiReady: boolean): PublicPaymentMethodOption[] {
    const mvolaReady = this.mvola.isAvailable() || papiReady;
    const orangeReady = this.orange.isAvailable() || papiReady;
    const airtelReady = this.airtel.isAvailable() || papiReady;
    const stripeReady = this.stripe.isAvailable();

    return [
      {
        method: "MVOLA",
        label: "MVola",
        description: "Paiement mobile instantané via votre numéro MVola",
        provider: this.mvola.isAvailable() ? "MVOLA" : "PAPI",
        available: true,
        configured: mvolaReady,
        requiresPhone: true,
        disabledReason: mvolaReady
          ? undefined
          : "Passerelle Papi/MVola en attente de clé API (Paramètres admin ou .env)",
      },
      {
        method: "ORANGE_MONEY",
        label: "Orange Money",
        description:
          "Règlement sécurisé avec votre compte Orange Money Madagascar",
        provider: this.orange.isAvailable() ? "ORANGE_MONEY" : "PAPI",
        available: true,
        configured: orangeReady,
        requiresPhone: true,
        disabledReason: orangeReady
          ? undefined
          : "Passerelle Papi/Orange Money en attente de clé API (Paramètres admin ou .env)",
      },
      {
        method: "AIRTEL_MONEY",
        label: "Airtel Money",
        description:
          "Règlement mobile rapide avec Airtel Money Madagascar",
        provider: this.airtel.isAvailable() ? "AIRTEL_MONEY" : "PAPI",
        available: true,
        configured: airtelReady,
        requiresPhone: true,
        disabledReason: airtelReady
          ? undefined
          : "Passerelle Papi/Airtel Money en attente de clé API (Paramètres admin ou .env)",
      },
      {
        method: "CARD_HOSTED",
        label: "Carte Bancaire Visa / MasterCard",
        description:
          "Paiement sécurisé par carte Visa ou MasterCard via Hosted Checkout Papi.mg",
        provider: "PAPI",
        available: true,
        configured: papiReady,
        requiresPhone: false,
        disabledReason: papiReady
          ? undefined
          : "Passerelle Papi Hosted Checkout en attente de clé API (Paramètres admin ou .env)",
      },
      {
        method: "STRIPE_CARD",
        label: "Visa / MasterCard",
        description:
          "Paiement international par carte Visa & MasterCard via Stripe (désactivé tant qu'une entité légale éligible n'est pas configurée)",
        provider: "STRIPE",
        available: stripeReady,
        configured: stripeReady,
        requiresPhone: false,
        disabledReason: stripeReady
          ? undefined
          : "Indisponible pour une entreprise établie directement à Madagascar",
      },
    ];
  }

  getAvailablePaymentMethods(): PublicPaymentMethodOption[] {
    return this.buildPaymentMethodOptions(this.papi.isAvailable());
  }

  async getAvailablePaymentMethodsAsync(): Promise<PublicPaymentMethodOption[]> {
    const papiReady = await this.papi.isAvailableAsync();
    return this.buildPaymentMethodOptions(papiReady);
  }

  async initiatePayment(
    input: PaymentInitiationInput
  ): Promise<PaymentInitiationResult> {
    const provider = this.resolveProviderForMethod(input.method);
    return provider.initiate(input);
  }

  async verifyWebhook(
    providerName: PaymentProviderName,
    rawBody: string,
    headers: Headers
  ): Promise<WebhookVerificationResult> {
    const provider = this.getProviderByName(providerName);
    return provider.verifyWebhook(rawBody, headers);
  }
}

export const paymentService = new PaymentService();
