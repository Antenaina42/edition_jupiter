import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import {
  hashPassword,
  logAdminAction,
  requireAdmin,
  verifySameOrigin,
} from "@/lib/auth";
import { ADMIN_ROLE_CODES, PERMISSIONS } from "@/lib/constants";
import { getClientIp } from "@/lib/rate-limit";

const createAdminSchema = z
  .object({
    firstName: z.string().trim().min(2, "Prénom requis").max(80),
    lastName: z.string().trim().min(2, "Nom requis").max(80),
    email: z.string().trim().email("Email invalide").toLowerCase(),
    phone: z.string().trim().max(30).optional().nullable(),
    roleCode: z.enum(["SUPER_ADMIN", "ADMIN", "GESTIONNAIRE"]),
    password: z
      .string()
      .min(8, "Le mot de passe doit contenir au moins 8 caractères")
      .max(128),
    confirmPassword: z.string().min(1, "Veuillez confirmer le mot de passe"),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: "Les mots de passe ne correspondent pas.",
    path: ["confirmPassword"],
  });

export async function GET() {
  const { errorResponse } = await requireAdmin(PERMISSIONS.ADMINS_MANAGE);
  if (errorResponse) return errorResponse;

  const [admins, roles, logs] = await Promise.all([
    prisma.user.findMany({
      where: { deletedAt: null, role: { code: { in: ADMIN_ROLE_CODES } } },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        phone: true,
        isActive: true,
        lastLoginAt: true,
        createdAt: true,
        role: { select: { id: true, code: true, name: true } },
      },
    }),
    prisma.role.findMany({
      where: { code: { in: ADMIN_ROLE_CODES } },
      orderBy: { code: "asc" },
    }),
    prisma.adminActivityLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 40,
      include: {
        adminUser: { select: { firstName: true, lastName: true, email: true } },
      },
    }),
  ]);

  return NextResponse.json({ admins, roles, logs });
}

export async function POST(request: Request) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Origine non autorisée." }, { status: 403 });
  }

  const { user, errorResponse } = await requireAdmin(PERMISSIONS.ADMINS_MANAGE);
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json();
    const parsed = createAdminSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Données invalides." },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const existing = await prisma.user.findUnique({ where: { email: d.email } });
    if (existing) {
      return NextResponse.json(
        { error: "Un utilisateur existe déjà avec cet email." },
        { status: 409 }
      );
    }

    const role = await prisma.role.findUnique({ where: { code: d.roleCode } });
    if (!role) {
      return NextResponse.json({ error: "Rôle introuvable." }, { status: 400 });
    }

    const passwordHash = await hashPassword(d.password);
    const created = await prisma.user.create({
      data: {
        email: d.email,
        passwordHash,
        firstName: d.firstName,
        lastName: d.lastName,
        phone: d.phone || null,
        roleId: role.id,
        isActive: true,
      },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        phone: true,
        isActive: true,
        role: { select: { code: true, name: true } },
      },
    });

    await logAdminAction({
      adminUserId: user.id,
      action: "ADMIN_CREATE",
      entityType: "User",
      entityId: created.id,
      details: { email: d.email, roleCode: d.roleCode },
      ipAddress: getClientIp(request.headers),
    });

    return NextResponse.json({ admin: created }, { status: 201 });
  } catch (err) {
    console.error("[API admin users POST]", err);
    return NextResponse.json(
      { error: "Erreur lors de la création de l'administrateur." },
      { status: 500 }
    );
  }
}
