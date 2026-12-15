import { NextResponse } from "next/server";
import { clearSessionCookie, verifySameOrigin } from "@/lib/auth";

export async function POST(request: Request) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Origine non autorisée." }, { status: 403 });
  }
  const response = NextResponse.json({ ok: true });
  return clearSessionCookie(response);
}
