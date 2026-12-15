import { NextResponse } from "next/server";
import { paymentService } from "@/lib/payments/payment-service";
import { processVerifiedWebhookEvent } from "@/lib/orders";
import type { PaymentProviderName } from "@/lib/payments/types";

function parseProviderParam(param: string): PaymentProviderName | null {
  const upper = param.toUpperCase();
  if (
    upper === "PAPI" ||
    upper === "STRIPE" ||
    upper === "MVOLA" ||
    upper === "ORANGE_MONEY" ||
    upper === "AIRTEL_MONEY"
  ) {
    return upper;
  }
  return null;
}

export async function POST(
  request: Request,
  context: { params: Promise<{ provider: string }> }
) {
  const { provider: providerParam } = await context.params;
  const providerName = parseProviderParam(providerParam);
  if (!providerName) {
    return NextResponse.json({ error: "Fournisseur inconnu." }, { status: 404 });
  }

  try {
    const rawBody = await request.text();
    const verification = await paymentService.verifyWebhook(
      providerName,
      rawBody,
      request.headers
    );

    const signatureHeader =
      request.headers.get("x-papi-signature") ||
      request.headers.get("stripe-signature") ||
      request.headers.get("x-mvola-signature") ||
      request.headers.get("x-orange-signature") ||
      request.headers.get("x-airtel-signature") ||
      undefined;

    const outcome = await processVerifiedWebhookEvent({
      provider: providerName,
      eventId: verification.eventId,
      signature: signatureHeader,
      signatureValid: verification.valid,
      transactionRef: verification.transactionRef,
      providerRef: verification.providerRef,
      status: verification.status,
      amountMinor: verification.amountMinor,
      currency: verification.currency,
      rawPayload: verification.rawPayload ?? { rawBody },
      reason: verification.reason,
    });

    if (!verification.valid) {
      return NextResponse.json(
        { error: verification.reason || "Signature webhook invalide." },
        { status: 401 }
      );
    }

    return NextResponse.json({ ok: true, status: outcome.status });
  } catch (err) {
    console.error(`[Webhook ${providerName}]`, err);
    return NextResponse.json(
      { error: "Erreur lors du traitement du webhook." },
      { status: 500 }
    );
  }
}
