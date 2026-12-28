import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import {
  hashPassword,
  logAdminAction,
  requireAdmin,
  verifySameOrigin,
} from "@/lib/auth";
import { PERMISSIONS } from "@/lib/constants";
import { getClientIp } from "@/lib/rate-limit";

const updateCustomerSchema = z
  .object({
    firstName: z.string().trim().min(2, "Prénom requis").max(80).optional(),
    lastName: z.string().trim().min(2, "Nom requis").max(80).optional(),
    email: z.string().trim().email("Email invalide").toLowerCase().optional(),
    phone: z.string().trim().max(30).nullable().optional(),
    isActive: z.boolean().optional(),
    password: z.string().max(128).optional(),
    confirmPassword: z.string().max(128).optional(),
  })
  .superRefine((data, ctx) => {
    if (data.password && data.password.length > 0) {
      if (data.password.length < 8) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Le mot de passe doit contenir au moins 8 caractères.",
          path: ["password"],
        });
      }
      if (data.password !== data.confirmPassword) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Les mots de passe ne correspondent pas.",
          path: ["confirmPassword"],
        });
      }
    }
  });

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Origine non autorisée." }, { status: 403 });
  }

  const { user, errorResponse } = await requireAdmin(PERMISSIONS.CUSTOMERS_READ);
  if (errorResponse) return errorResponse;

  try {
    const { id } = await context.params;
    const body = await request.json();
    const parsed = updateCustomerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Données invalides." },
        { status: 400 }
      );
    }

    const existing = await prisma.user.findFirst({
      where: { id, deletedAt: null, role: { code: "CUSTOMER" } },
    });
    if (!existing) {
      return NextResponse.json({ error: "Client introuvable." }, { status: 404 });
    }

    const d = parsed.data;
    if (d.email && d.email !== existing.email) {
      const emailTaken = await prisma.user.findUnique({
        where: { email: d.email },
      });
      if (emailTaken) {
        return NextResponse.json(
          { error: "Cette adresse email est déjà utilisée par un autre compte." },
          { status: 409 }
        );
      }
    }

    const passwordHash =
      d.password && d.password.length >= 8
        ? await hashPassword(d.password)
        : undefined;

    const updated = await prisma.user.update({
      where: { id },
      data: {
        ...(d.firstName !== undefined ? { firstName: d.firstName } : {}),
        ...(d.lastName !== undefined ? { lastName: d.lastName } : {}),
        ...(d.email !== undefined ? { email: d.email } : {}),
        ...(d.phone !== undefined ? { phone: d.phone || null } : {}),
        ...(d.isActive !== undefined ? { isActive: d.isActive } : {}),
        ...(passwordHash ? { passwordHash } : {}),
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
      action: "CUSTOMER_UPDATE",
      entityType: "User",
      entityId: id,
      details: {
        email: updated.email,
        isActive: updated.isActive,
        passwordUpdated: Boolean(passwordHash),
      },
      ipAddress: getClientIp(request.headers),
    });

    return NextResponse.json({ customer: updated });
  } catch (err) {
    console.error("[API admin customer PATCH]", err);
    return NextResponse.json(
      { error: "Erreur lors de la modification du client." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Origine non autorisée." }, { status: 403 });
  }

  const { user, errorResponse } = await requireAdmin(PERMISSIONS.CUSTOMERS_READ);
  if (errorResponse) return errorResponse;

  try {
    const { id } = await context.params;
    const existing = await prisma.user.findFirst({
      where: { id, deletedAt: null, role: { code: "CUSTOMER" } },
      include: { _count: { select: { orders: true } } },
    });
    if (!existing) {
      return NextResponse.json({ error: "Client introuvable." }, { status: 404 });
    }

    if (existing._count.orders === 0) {
      await prisma.$transaction([
        prisma.favorite.deleteMany({ where: { userId: id } }),
        prisma.cart.deleteMany({ where: { userId: id } }),
        prisma.user.delete({ where: { id } }),
      ]);
    } else {
      await prisma.user.update({
        where: { id },
        data: {
          deletedAt: new Date(),
          isActive: false,
        },
      });
    }

    await logAdminAction({
      adminUserId: user.id,
      action: "CUSTOMER_DELETE",
      entityType: "User",
      entityId: id,
      details: {
        email: existing.email,
        hardDeleted: existing._count.orders === 0,
      },
      ipAddress: getClientIp(request.headers),
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[API admin customer DELETE]", err);
    return NextResponse.json(
      { error: "Erreur lors de la suppression du client." },
      { status: 500 }
    );
  }
}
