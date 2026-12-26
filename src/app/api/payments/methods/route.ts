import { NextResponse } from "next/server";
import { paymentService } from "@/lib/payments/payment-service";

export const dynamic = "force-dynamic";

export async function GET() {
  const methods = await paymentService.getAvailablePaymentMethodsAsync();
  return NextResponse.json(
    { methods },
    {
      headers: {
        "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
      },
    }
  );
}
