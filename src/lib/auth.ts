import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { SignJWT, jwtVerify } from "jose";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import { prisma } from "./prisma";
import {
  ADMIN_ROLE_CODES,
  ROLE_PERMISSIONS_MAP,
  type PermissionCode,
  type RoleCode,
} from "./constants";

const SESSION_COOKIE_NAME = "jupiter_session";
const SESSION_DURATION_SECONDS = 60 * 60 * 24 * 7; // 7 days

function getJwtSecret(): Uint8Array {
  const secret =
    process.env.JWT_SECRET?.trim() ||
    "dev-only-jupiter-fallback-secret-change-in-production-env-64chars";
  return new TextEncoder().encode(secret);
}

export interface SessionPayload {
  userId: string;
  email: string;
  roleCode: RoleCode;
}

export interface AuthenticatedUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone: string | null;
  avatarUrl: string | null;
  hasGoogleAccount: boolean;
  roleCode: RoleCode;
  roleName: string;
  permissions: PermissionCode[];
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(
  password: string,
  hash: string
): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export async function createSessionToken(payload: SessionPayload): Promise<string> {
  return new SignJWT({
    email: payload.email,
    roleCode: payload.roleCode,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.userId)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DURATION_SECONDS}s`)
    .sign(getJwtSecret());
}

export async function verifySessionToken(
  token: string
): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtSecret());
    if (!payload.sub || !payload.email || !payload.roleCode) {
      return null;
    }
    return {
      userId: payload.sub,
      email: String(payload.email),
      roleCode: String(payload.roleCode) as RoleCode,
    };
  } catch {
    return null;
  }
}

export function attachSessionCookie(
  response: NextResponse,
  token: string
): NextResponse {
  response.cookies.set({
    name: SESSION_COOKIE_NAME,
    value: token,
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_DURATION_SECONDS,
  });
  return response;
}

export function clearSessionCookie(response: NextResponse): NextResponse {
  response.cookies.set({
    name: SESSION_COOKIE_NAME,
    value: "",
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
  return response;
}

export async function getSessionUser(): Promise<AuthenticatedUser | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (!token) return null;

    const payload = await verifySessionToken(token);
    if (!payload) return null;

    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
      include: {
        role: {
          include: {
            permissions: {
              include: { permission: true },
            },
          },
        },
      },
    });

    if (!user || !user.isActive || user.deletedAt) {
      return null;
    }

    const roleCode = user.role.code as RoleCode;
    const dbPermissions = user.role.permissions.map(
      (rp) => rp.permission.code as PermissionCode
    );
    const permissions =
      dbPermissions.length > 0
        ? dbPermissions
        : ROLE_PERMISSIONS_MAP[roleCode] ?? [];

    return {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      phone: user.phone,
      avatarUrl: user.avatarUrl ?? null,
      hasGoogleAccount: Boolean(user.googleId),
      roleCode,
      roleName: user.role.name,
      permissions,
    };
  } catch {
    return null;
  }
}

export function hasPermission(
  user: AuthenticatedUser | null,
  permission: PermissionCode
): boolean {
  if (!user) return false;
  if (user.roleCode === "SUPER_ADMIN") return true;
  return user.permissions.includes(permission);
}

export function isAdminRole(roleCode: RoleCode): boolean {
  return ADMIN_ROLE_CODES.includes(roleCode);
}

export async function requireUser(): Promise<
  | { user: AuthenticatedUser; errorResponse?: never }
  | { user?: never; errorResponse: NextResponse }
> {
  const user = await getSessionUser();
  if (!user) {
    return {
      errorResponse: NextResponse.json(
        { error: "Authentification requise." },
        { status: 401 }
      ),
    };
  }
  return { user };
}

export async function requireAdmin(permission?: PermissionCode): Promise<
  | { user: AuthenticatedUser; errorResponse?: never }
  | { user?: never; errorResponse: NextResponse }
> {
  const user = await getSessionUser();
  if (!user) {
    return {
      errorResponse: NextResponse.json(
        { error: "Authentification administrateur requise." },
        { status: 401 }
      ),
    };
  }
  if (!isAdminRole(user.roleCode)) {
    return {
      errorResponse: NextResponse.json(
        { error: "Accès réservé à l'équipe d'administration." },
        { status: 403 }
      ),
    };
  }
  if (permission && !hasPermission(user, permission)) {
    return {
      errorResponse: NextResponse.json(
        { error: "Permission insuffisante pour cette action." },
        { status: 403 }
      ),
    };
  }
  return { user };
}

export async function logAdminAction(params: {
  adminUserId: string;
  action: string;
  entityType: string;
  entityId?: string;
  details?: Record<string, unknown>;
  ipAddress?: string;
}) {
  try {
    await prisma.adminActivityLog.create({
      data: {
        adminUserId: params.adminUserId,
        action: params.action,
        entityType: params.entityType,
        entityId: params.entityId,
        details: params.details ? (params.details as object) : undefined,
        ipAddress: params.ipAddress,
      },
    });
  } catch {
    // Non-blocking audit logger
  }
}

export function verifySameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true; // Same-origin or server-to-server without Origin header

  const allowedHosts = new Set<string>();
  const host = request.headers.get("host");
  if (host) allowedHosts.add(host.trim().toLowerCase());

  const forwardedHost = request.headers.get("x-forwarded-host");
  if (forwardedHost) {
    for (const part of forwardedHost.split(",")) {
      const h = part.trim().toLowerCase();
      if (h) allowedHosts.add(h);
    }
  }

  const configuredSiteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (configuredSiteUrl) {
    try {
      allowedHosts.add(new URL(configuredSiteUrl).host.toLowerCase());
    } catch {
      // ignore invalid URL
    }
  }

  if (allowedHosts.size === 0) return true;

  try {
    const parsedOrigin = new URL(origin);
    return allowedHosts.has(parsedOrigin.host.toLowerCase());
  } catch {
    return false;
  }
}

export function generateOpaqueToken(): string {
  return crypto.randomBytes(32).toString("hex");
}

export function hashOpaqueToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex");
}
