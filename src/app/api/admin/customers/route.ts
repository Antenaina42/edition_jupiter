import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import {
  hashPassword,
  logAdminAction,
  requireAdmin,
  verifySameOrigin,
} from "@/lib/auth";
import { PERMISSIONS, ROLE_CODES } from "@/lib/constants";
import { getClientIp } from "@/lib/rate-limit";

const createCustomerSchema = z
  .object({
    firstName: z.string().trim().min(2, "Prénom requis (min. 2 car.)").max(80),
    lastName: z.string().trim().min(2, "Nom requis (min. 2 car.)").max(80),
    email: z.string().trim().email("Email invalide").toLowerCase(),
    phone: z.string().trim().max(30).optional().nullable(),
    password: z
      .string()
      .min(8, "Le mot de passe doit contenir au moins 8 caractères")
      .max(128),
    confirmPassword: z.string().min(1, "Veuillez confirmer le mot de passe"),
    isActive: z.boolean().default(true),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: "Les mots de passe ne correspondent pas.",
    path: ["confirmPassword"],
  });

export async function GET(request: Request) {
  const { errorResponse } = await requireAdmin(PERMISSIONS.CUSTOMERS_READ);
  if (errorResponse) return errorResponse;

  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q")?.trim() || "";

  const users = await prisma.user.findMany({
    where: {
      deletedAt: null,
      role: { code: "CUSTOMER" },
      ...(q
        ? {
            OR: [
              { email: { contains: q } },
              { firstName: { contains: q } },
              { lastName: { contains: q } },
              { phone: { contains: q } },
            ],
          }
        : {}),
    },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      email: true,
      firstName: true,
      lastName: true,
      phone: true,
      isActive: true,
      googleId: true,
      createdAt: true,
      lastLoginAt: true,
      orders: {
        select: {
          id: true,
          orderNumber: true,
          totalMinor: true,
          orderStatus: true,
          paymentStatus: true,
          createdAt: true,
        },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  const customers = users.map((u) => ({
    ...u,
    hasGoogleAccount: Boolean(u.googleId),
    ordersCount: u.orders.length,
    totalSpentMinor: u.orders
      .filter((o) => o.paymentStatus === "SUCCESS")
      .reduce((acc, o) => acc + o.totalMinor, 0),
  }));

  return NextResponse.json({ customers });
}

export async function POST(request: Request) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Origine non autorisée." }, { status: 403 });
  }

  const { user, errorResponse } = await requireAdmin(PERMISSIONS.CUSTOMERS_READ);
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json();
    const parsed = createCustomerSchema.safeParse(body);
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
        { error: "Un compte existe déjà avec cette adresse email." },
        { status: 409 }
      );
    }

    const customerRole = await prisma.role.upsert({
      where: { code: ROLE_CODES.CUSTOMER },
      update: {},
      create: {
        code: ROLE_CODES.CUSTOMER,
        name: "Client",
        description: "Compte client de la librairie en ligne",
      },
    });

    const passwordHash = await hashPassword(d.password);
    const created = await prisma.user.create({
      data: {
        email: d.email,
        passwordHash,
        firstName: d.firstName,
        lastName: d.lastName,
        phone: d.phone || null,
        roleId: customerRole.id,
        isActive: d.isActive,
      },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        phone: true,
        isActive: true,
        createdAt: true,
      },
    });

    await logAdminAction({
      adminUserId: user.id,
      action: "CUSTOMER_CREATE",
      entityType: "User",
      entityId: created.id,
      details: { email: d.email },
      ipAddress: getClientIp(request.headers),
    });

    return NextResponse.json({ customer: created }, { status: 201 });
  } catch (err) {
    console.error("[API admin customers POST]", err);
    return NextResponse.json(
      { error: "Erreur lors de la création du client." },
      { status: 500 }
    );
  }
}
