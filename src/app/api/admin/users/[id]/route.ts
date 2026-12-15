import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { logAdminAction, requireAdmin, verifySameOrigin } from "@/lib/auth";
import { PERMISSIONS } from "@/lib/constants";
import { getClientIp } from "@/lib/rate-limit";

const updateAdminSchema = z.object({
  roleCode: z.enum(["SUPER_ADMIN", "ADMIN", "GESTIONNAIRE"]).optional(),
  isActive: z.boolean().optional(),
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
      return NextResponse.json({ error: "Données invalides." }, { status: 400 });
    }

    if (id === user.id && parsed.data.isActive === false) {
      return NextResponse.json(
        { error: "Vous ne pouvez pas désactiver votre propre compte." },
        { status: 400 }
      );
    }

    let roleId: string | undefined;
    if (parsed.data.roleCode) {
      const role = await prisma.role.findUnique({
        where: { code: parsed.data.roleCode },
      });
      if (!role) {
        return NextResponse.json({ error: "Rôle introuvable." }, { status: 400 });
      }
      roleId = role.id;
    }

    const updated = await prisma.user.update({
      where: { id },
      data: {
        ...(roleId ? { roleId } : {}),
        ...(parsed.data.isActive !== undefined ? { isActive: parsed.data.isActive } : {}),
      },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        isActive: true,
        role: { select: { code: true, name: true } },
      },
    });

    await logAdminAction({
      adminUserId: user.id,
      action: "ADMIN_UPDATE",
      entityType: "User",
      entityId: id,
      details: parsed.data,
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
