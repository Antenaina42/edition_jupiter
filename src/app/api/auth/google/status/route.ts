import { NextResponse } from "next/server";
import { getEffectiveGoogleOAuthConfig } from "@/lib/auth/google-config";

export const dynamic = "force-dynamic";

export async function GET() {
  const cfg = await getEffectiveGoogleOAuthConfig();
  return NextResponse.json(
    { enabled: cfg.configured },
    { headers: { "Cache-Control": "no-store" } }
  );
}
