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

const updateAdminSchema = z
  .object({
    firstName: z.string().trim().min(2).max(80).optional(),
    lastName: z.string().trim().min(2).max(80).optional(),
    email: z.string().trim().email("Email invalide").toLowerCase().optional(),
    phone: z.string().trim().max(30).nullable().optional(),
    roleCode: z.enum(["SUPER_ADMIN", "ADMIN", "GESTIONNAIRE"]).optional(),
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

  const { user, errorResponse } = await requireAdmin(PERMISSIONS.ADMINS_MANAGE);
  if (errorResponse) return errorResponse;

  try {
    const { id } = await context.params;
    const body = await request.json();
    const parsed = updateAdminSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Données invalides." },
        { status: 400 }
      );
    }

    const existing = await prisma.user.findFirst({
      where: { id, deletedAt: null },
      include: { role: true },
    });
    if (!existing) {
      return NextResponse.json(
        { error: "Administrateur introuvable." },
        { status: 404 }
      );
    }

    const d = parsed.data;
    if (id === user.id && d.isActive === false) {
      return NextResponse.json(
        { error: "Vous ne pouvez pas désactiver votre propre compte." },
        { status: 400 }
      );
    }

    if (
      existing.role.code === "SUPER_ADMIN" &&
      (d.isActive === false || (d.roleCode && d.roleCode !== "SUPER_ADMIN"))
    ) {
      const otherSuperAdmins = await prisma.user.count({
        where: {
          id: { not: id },
          deletedAt: null,
          isActive: true,
          role: { code: "SUPER_ADMIN" },
        },
      });
      if (otherSuperAdmins === 0) {
        return NextResponse.json(
          { error: "Impossible de rétrograder ou désactiver le dernier SUPER ADMIN actif." },
          { status: 400 }
        );
      }
    }

    if (d.email && d.email !== existing.email) {
      const taken = await prisma.user.findUnique({ where: { email: d.email } });
      if (taken) {
        return NextResponse.json(
          { error: "Un utilisateur utilise déjà cet email." },
          { status: 409 }
        );
      }
    }

    let roleId: string | undefined;
    if (d.roleCode) {
      const role = await prisma.role.findUnique({ where: { code: d.roleCode } });
      if (!role) {
        return NextResponse.json({ error: "Rôle introuvable." }, { status: 400 });
      }
      roleId = role.id;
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
        ...(roleId ? { roleId } : {}),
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
        role: { select: { code: true, name: true } },
      },
    });

    await logAdminAction({
      adminUserId: user.id,
      action: "ADMIN_UPDATE",
      entityType: "User",
      entityId: id,
      details: {
        email: updated.email,
        roleCode: updated.role.code,
        isActive: updated.isActive,
        passwordUpdated: Boolean(passwordHash),
      },
      ipAddress: getClientIp(request.headers),
    });

    return NextResponse.json({ admin: updated });
  } catch (err) {
    console.error("[API admin user PATCH]", err);
    return NextResponse.json(
      { error: "Erreur mise à jour administrateur." },
      { status: 400 }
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

  const { user, errorResponse } = await requireAdmin(PERMISSIONS.ADMINS_MANAGE);
  if (errorResponse) return errorResponse;

  try {
    const { id } = await context.params;
    if (id === user.id) {
      return NextResponse.json(
        { error: "Vous ne pouvez pas supprimer votre propre compte administrateur." },
        { status: 400 }
      );
    }

    const existing = await prisma.user.findFirst({
      where: { id, deletedAt: null },
      include: {
        role: true,
        _count: { select: { orders: true, adminLogs: true, stockMovements: true } },
      },
    });
    if (!existing) {
      return NextResponse.json(
        { error: "Administrateur introuvable." },
        { status: 404 }
      );
    }

    if (existing.role.code === "SUPER_ADMIN") {
      const otherSuperAdmins = await prisma.user.count({
        where: {
          id: { not: id },
          deletedAt: null,
          isActive: true,
          role: { code: "SUPER_ADMIN" },
        },
      });
      if (otherSuperAdmins === 0) {
        return NextResponse.json(
          { error: "Impossible de supprimer le dernier SUPER ADMIN actif." },
          { status: 400 }
        );
      }
    }

    const hasHistory =
      existing._count.orders > 0 ||
      existing._count.adminLogs > 0 ||
      existing._count.stockMovements > 0;

    if (!hasHistory) {
      await prisma.user.delete({ where: { id } });
    } else {
      await prisma.user.update({
        where: { id },
        data: { deletedAt: new Date(), isActive: false },
      });
    }

    await logAdminAction({
      adminUserId: user.id,
      action: "ADMIN_DELETE",
      entityType: "User",
      entityId: id,
      details: { email: existing.email, hardDeleted: !hasHistory },
      ipAddress: getClientIp(request.headers),
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[API admin user DELETE]", err);
    return NextResponse.json(
      { error: "Erreur lors de la suppression de l'administrateur." },
      { status: 500 }
    );
  }
}
