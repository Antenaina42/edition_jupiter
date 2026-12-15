import { NextResponse } from "next/server";
import { paymentService } from "@/lib/payments/payment-service";

export async function GET() {
  return NextResponse.json({
    methods: paymentService.getAvailablePaymentMethods(),
  });
}
