import { NextResponse } from "next/server";
import crypto from "crypto";
import {
  getEffectiveGoogleOAuthConfig,
  resolveSiteOrigin,
} from "@/lib/auth/google-config";

export const dynamic = "force-dynamic";

const OAUTH_COOKIE_NAME = "jupiter_google_oauth";

function sanitizeReturnPath(raw: string | null, fallback = "/compte"): string {
  if (!raw) return fallback;
  const trimmed = raw.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//")) return fallback;
  return trimmed;
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const nextPath = sanitizeReturnPath(url.searchParams.get("next"), "/compte");
  const sourcePage = sanitizeReturnPath(
    url.searchParams.get("from"),
    "/inscription"
  );

  const origin = resolveSiteOrigin(request);
  const cfg = await getEffectiveGoogleOAuthConfig();

  if (!cfg.configured) {
    const sep = sourcePage.includes("?") ? "&" : "?";
    return NextResponse.redirect(
      `${origin}${sourcePage}${sep}google_error=not_configured`
    );
  }

  const state = crypto.randomBytes(24).toString("base64url");
  const codeVerifier = crypto.randomBytes(32).toString("base64url");
  const codeChallenge = crypto
    .createHash("sha256")
    .update(codeVerifier)
    .digest("base64url");

  const redirectUri = `${origin}/api/auth/google/callback`;

  const googleParams = new URLSearchParams({
    client_id: cfg.clientId,
    redirect_uri: redirectUri,
    response_type: "code",
    scope: "openid email profile",
    state,
    code_challenge: codeChallenge,
    code_challenge_method: "S256",
    prompt: "select_account",
  });

  const response = NextResponse.redirect(
    `https://accounts.google.com/o/oauth2/v2/auth?${googleParams.toString()}`
  );

  response.cookies.set({
    name: OAUTH_COOKIE_NAME,
    value: JSON.stringify({
      state,
      codeVerifier,
      next: nextPath,
      from: sourcePage,
    }),
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 600,
  });

  return response;
}
