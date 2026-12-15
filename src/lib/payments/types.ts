export type PaymentMethodType =
  | "MVOLA"
  | "ORANGE_MONEY"
  | "AIRTEL_MONEY"
  | "CARD_HOSTED"
  | "STRIPE_CARD";

export type PaymentProviderName =
  | "PAPI"
  | "MVOLA"
  | "ORANGE_MONEY"
  | "AIRTEL_MONEY"
  | "STRIPE";

export type UnifiedPaymentStatus =
  | "PENDING"
  | "SUCCESS"
  | "FAILED"
  | "CANCELLED"
  | "REFUNDED";

export interface PaymentInitiationInput {
  orderId: string;
  orderNumber: string;
  amountMinor: number;
  currency: string;
  method: PaymentMethodType;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  payerPhone?: string;
  transactionRef: string;
  description: string;
  successUrl: string;
  failureUrl: string;
  notificationUrl: string;
}

export interface PaymentInitiationResult {
  provider: PaymentProviderName;
  status: UnifiedPaymentStatus;
  transactionRef: string;
  providerRef?: string;
  checkoutUrl?: string;
  requiresPhoneConfirmation?: boolean;
  sandboxSimulatedPrompt?: boolean;
  instructions: string;
  rawRequest?: Record<string, unknown>;
  rawResponse?: Record<string, unknown>;
}

export interface WebhookVerificationResult {
  valid: boolean;
  provider: PaymentProviderName;
  eventId?: string;
  transactionRef?: string;
  providerRef?: string;
  status?: UnifiedPaymentStatus;
  amountMinor?: number;
  currency?: string;
  reason?: string;
  rawPayload?: Record<string, unknown>;
}

export interface PaymentProvider {
  readonly name: PaymentProviderName;
  isAvailable(): boolean;
  supportsMethod(method: PaymentMethodType): boolean;
  initiate(input: PaymentInitiationInput): Promise<PaymentInitiationResult>;
  verifyWebhook(
    rawBody: string,
    headers: Headers
  ): Promise<WebhookVerificationResult>;
}
