import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import crypto from "crypto";
import { prisma } from "@/lib/prisma";
import {
  attachSessionCookie,
  createSessionToken,
  hashPassword,
} from "@/lib/auth";
import { ROLE_CODES, type RoleCode } from "@/lib/constants";
import {
  getEffectiveGoogleOAuthConfig,
  resolveSiteOrigin,
} from "@/lib/auth/google-config";

export const dynamic = "force-dynamic";

const OAUTH_COOKIE_NAME = "jupiter_google_oauth";

interface OAuthStateCookie {
  state: string;
  codeVerifier: string;
  next: string;
  from: string;
}

function safeRedirect(origin: string, path: string, errorCode?: string) {
  const cleanPath =
    path.startsWith("/") && !path.startsWith("//") ? path : "/connexion";
  const target = errorCode
    ? `${origin}${cleanPath}${cleanPath.includes("?") ? "&" : "?"}google_error=${encodeURIComponent(errorCode)}`
    : `${origin}${cleanPath}`;
  const res = NextResponse.redirect(target);
  res.cookies.set({
    name: OAUTH_COOKIE_NAME,
    value: "",
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
  return res;
}

export async function GET(request: Request) {
  const origin = resolveSiteOrigin(request);
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const googleError = url.searchParams.get("error");

  const cookieStore = await cookies();
  const rawCookie = cookieStore.get(OAUTH_COOKIE_NAME)?.value;
  let stored: OAuthStateCookie | null = null;
  if (rawCookie) {
    try {
      stored = JSON.parse(rawCookie) as OAuthStateCookie;
    } catch {
      stored = null;
    }
  }

  const fallbackFrom = stored?.from || "/inscription";
  const nextPath = stored?.next || "/compte";

  if (googleError) {
    return safeRedirect(origin, fallbackFrom, "cancelled");
  }

  if (!code || !state || !stored?.state || !stored.codeVerifier) {
    return safeRedirect(origin, fallbackFrom, "invalid_state");
  }

  const stateA = Buffer.from(state, "utf8");
  const stateB = Buffer.from(stored.state, "utf8");
  if (
    stateA.length !== stateB.length ||
    !crypto.timingSafeEqual(stateA, stateB)
  ) {
    return safeRedirect(origin, fallbackFrom, "invalid_state");
  }

  const cfg = await getEffectiveGoogleOAuthConfig();
  if (!cfg.configured) {
    return safeRedirect(origin, fallbackFrom, "not_configured");
  }

  try {
    const redirectUri = `${origin}/api/auth/google/callback`;
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: cfg.clientId,
        client_secret: cfg.clientSecret,
        redirect_uri: redirectUri,
        grant_type: "authorization_code",
        code_verifier: stored.codeVerifier,
      }),
    });

    if (!tokenRes.ok) {
      return safeRedirect(origin, fallbackFrom, "token_exchange_failed");
    }

    const tokenJson = (await tokenRes.json()) as { access_token?: string };
    if (!tokenJson.access_token) {
      return safeRedirect(origin, fallbackFrom, "token_exchange_failed");
    }

    const userInfoRes = await fetch(
      "https://www.googleapis.com/oauth2/v3/userinfo",
      {
        headers: { Authorization: `Bearer ${tokenJson.access_token}` },
      }
    );

    if (!userInfoRes.ok) {
      return safeRedirect(origin, fallbackFrom, "profile_fetch_failed");
    }

    const profile = (await userInfoRes.json()) as {
      sub?: string;
      email?: string;
      email_verified?: boolean;
      given_name?: string;
      family_name?: string;
      name?: string;
      picture?: string;
    };

    const email = profile.email?.trim().toLowerCase();
    const googleId = profile.sub?.trim();
    if (!email || !googleId || profile.email_verified === false) {
      return safeRedirect(origin, fallbackFrom, "email_unverified");
    }

    let user = await prisma.user.findFirst({
      where: {
        OR: [{ googleId }, { email }],
      },
      include: { role: true },
    });

    if (user && (user.deletedAt || !user.isActive)) {
      return safeRedirect(origin, fallbackFrom, "account_disabled");
    }

    if (user) {
      user = await prisma.user.update({
        where: { id: user.id },
        data: {
          googleId: user.googleId || googleId,
          avatarUrl: profile.picture || user.avatarUrl,
          lastLoginAt: new Date(),
        },
        include: { role: true },
      });
    } else {
      const customerRole = await prisma.role.upsert({
        where: { code: ROLE_CODES.CUSTOMER },
        update: {},
        create: {
          code: ROLE_CODES.CUSTOMER,
          name: "Client",
          description: "Compte client de la librairie en ligne",
        },
      });

      const fullNameParts = (profile.name || "").trim().split(/\s+/);
      const firstName =
        profile.given_name?.trim() || fullNameParts[0] || "Client";
      const lastName =
        profile.family_name?.trim() ||
        fullNameParts.slice(1).join(" ") ||
        "Jupiter";

      const randomSecret = crypto.randomBytes(36).toString("base64url");
      const passwordHash = await hashPassword(randomSecret);

      user = await prisma.user.create({
        data: {
          email,
          passwordHash,
          firstName: firstName.slice(0, 80),
          lastName: lastName.slice(0, 80),
          googleId,
          avatarUrl: profile.picture?.slice(0, 500) || null,
          roleId: customerRole.id,
          isActive: true,
          lastLoginAt: new Date(),
        },
        include: { role: true },
      });
    }

    const sessionToken = await createSessionToken({
      userId: user.id,
      email: user.email,
      roleCode: user.role.code as RoleCode,
    });

    const destination =
      nextPath === "/compte" &&
      (user.role.code === "SUPER_ADMIN" ||
        user.role.code === "ADMIN" ||
        user.role.code === "GESTIONNAIRE")
        ? "/admin"
        : nextPath;

    const response = safeRedirect(origin, destination);
    return attachSessionCookie(response, sessionToken);
  } catch (err) {
    console.error("[Google OAuth callback]", err);
    return safeRedirect(origin, fallbackFrom, "oauth_error");
  }
}
