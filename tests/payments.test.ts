import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import crypto from "crypto";
import { PapiProvider } from "@/lib/payments/papi-provider";
import { StripeProvider } from "@/lib/payments/stripe-provider";
import { paymentService } from "@/lib/payments/payment-service";

describe("Payment Providers & Security", () => {
  const originalEnv = { ...process.env };

  beforeEach(() => {
    process.env = { ...originalEnv };
  });

  afterEach(() => {
    process.env = originalEnv;
    vi.restoreAllMocks();
  });

  it("StripeProvider reste strictement désactivé pour Madagascar", () => {
    process.env.STRIPE_ENABLED = "true";
    process.env.STRIPE_MERCHANT_COUNTRY = "MG";
    process.env.STRIPE_SECRET_KEY = "sk_test_dummy";

    const stripe = new StripeProvider();
    expect(stripe.isAvailable()).toBe(false);

    process.env.STRIPE_MERCHANT_COUNTRY = "";
    expect(stripe.isAvailable()).toBe(false);

    process.env.STRIPE_ENABLED = "false";
    process.env.STRIPE_MERCHANT_COUNTRY = "FR";
    expect(stripe.isAvailable()).toBe(false);
  });

  it("StripeProvider devient disponible uniquement si activé avec un pays éligible", () => {
    process.env.STRIPE_ENABLED = "true";
    process.env.STRIPE_MERCHANT_COUNTRY = "FR";
    process.env.STRIPE_SECRET_KEY = "sk_test_dummy";

    const stripe = new StripeProvider();
    expect(stripe.isAvailable()).toBe(true);
  });

  it("PapiProvider vérifie correctement la signature HMAC-SHA256 des webhooks", async () => {
    const secret = "test-papi-webhook-secret-123";
    process.env.PAPI_WEBHOOK_SECRET = secret;

    const payload = JSON.stringify({
      paymentStatus: "SUCCESS",
      amount: 25000,
      currency: "MGA",
      paymentMethod: "MVOLA",
      merchantReference: "JUP-TEST-001",
      paymentReference: "papi-uuid-999",
    });

    const validSig = crypto
      .createHmac("sha256", secret)
      .update(payload, "utf8")
      .digest("hex");

    const papi = new PapiProvider();
    const okResult = await papi.verifyWebhook(
      payload,
      new Headers({ "x-papi-signature": validSig })
    );

    expect(okResult.valid).toBe(true);
    expect(okResult.status).toBe("SUCCESS");
    expect(okResult.transactionRef).toBe("JUP-TEST-001");
    expect(okResult.amountMinor).toBe(25000);

    const badSigResult = await papi.verifyWebhook(
      payload,
      new Headers({ "x-papi-signature": "0".repeat(validSig.length) })
    );
    expect(badSigResult.valid).toBe(false);

    const missingSigResult = await papi.verifyWebhook(payload, new Headers());
    expect(missingSigResult.valid).toBe(false);
  });

  it("PapiProvider rejette les montants inférieurs à 300 MGA et initie via API v1/payments", async () => {
    process.env.PAPI_API_KEY = "papi-sandbox-key";
    const papi = new PapiProvider();

    await expect(
      papi.initiate({
        orderId: "ord_1",
        orderNumber: "JUP-2026-00001",
        amountMinor: 200,
        currency: "MGA",
        method: "MVOLA",
        customerName: "Jean Rakoto",
        customerEmail: "jean@example.com",
        customerPhone: "0341230001",
        transactionRef: "TX-LOW",
        description: "Test",
        successUrl: "http://localhost:3000/ok",
        failureUrl: "http://localhost:3000/ko",
        notificationUrl: "http://localhost:3000/webhook",
      })
    ).rejects.toThrow(/300 MGA/i);

    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          paymentStatus: "PENDING",
          paymentReference: "papi-ref-123",
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      )
    );

    const res = await papi.initiate({
      orderId: "ord_2",
      orderNumber: "JUP-2026-00002",
      amountMinor: 15000,
      currency: "MGA",
      method: "MVOLA",
      customerName: "Jean Rakoto",
      customerEmail: "jean@example.com",
      customerPhone: "+261 34 12 300 01",
      transactionRef: "TX-OK-1",
      description: "Commande livres Jupiter",
      successUrl: "http://localhost:3000/ok",
      failureUrl: "http://localhost:3000/ko",
      notificationUrl: "http://localhost:3000/webhook",
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(res.provider).toBe("PAPI");
    expect(res.status).toBe("PENDING");
    expect(res.providerRef).toBe("papi-ref-123");
    expect(res.requiresPhoneConfirmation).toBe(true);
  });

  it("PapiProvider génère un lien Hosted Checkout BRED/Visa pour CARD_HOSTED", async () => {
    process.env.PAPI_API_KEY = "papi-sandbox-key";
    const papi = new PapiProvider();

    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          paymentLink: "https://payment-form.papi.mg/test-link",
          paymentReference: "papi-card-ref-456",
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      )
    );

    const res = await papi.initiate({
      orderId: "ord_3",
      orderNumber: "JUP-2026-00003",
      amountMinor: 40000,
      currency: "MGA",
      method: "CARD_HOSTED",
      customerName: "Jean Rakoto",
      customerEmail: "jean@example.com",
      customerPhone: "0341230001",
      transactionRef: "TX-CARD-1",
      description: "Commande carte Papi",
      successUrl: "http://localhost:3055/ok",
      failureUrl: "http://localhost:3055/ko",
      notificationUrl: "http://localhost:3055/webhook",
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [, init] = fetchMock.mock.calls[0];
    const sentBody = JSON.parse(String(init?.body)) as Record<string, unknown>;
    expect(sentBody.provider).toBe("BRED");
    expect(sentBody.payerEmail).toBe("jean@example.com");
    expect(sentBody.payerPhone).toBe("+261341230001");
    expect(res.checkoutUrl).toBe("https://payment-form.papi.mg/test-link");
    expect(res.requiresPhoneConfirmation).toBe(false);
  });

  it("PaymentService expose toutes les méthodes avec Stripe désactivé par défaut", () => {
    const methods = paymentService.getAvailablePaymentMethods();
    const stripeOption = methods.find((m) => m.method === "STRIPE_CARD");
    expect(stripeOption?.available).toBe(false);
    expect(methods.some((m) => m.method === "MVOLA")).toBe(true);
    expect(methods.some((m) => m.method === "ORANGE_MONEY")).toBe(true);
    expect(methods.some((m) => m.method === "AIRTEL_MONEY")).toBe(true);
    expect(methods.some((m) => m.method === "CARD_HOSTED")).toBe(true);
  });
});
