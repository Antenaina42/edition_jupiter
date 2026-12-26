import { NextResponse } from "next/server";
import { paymentService } from "@/lib/payments/payment-service";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json(
    {
      methods: paymentService.getAvailablePaymentMethods(),
    },
    {
      headers: {
        "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
      },
    }
  );
}
