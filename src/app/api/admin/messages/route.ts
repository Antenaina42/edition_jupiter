import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { logAdminAction, requireAdmin, verifySameOrigin } from "@/lib/auth";
import { PERMISSIONS } from "@/lib/constants";
import { getClientIp } from "@/lib/rate-limit";

export async function GET() {
  const { errorResponse } = await requireAdmin(PERMISSIONS.CONTENT_MANAGE);
  if (errorResponse) return errorResponse;

  const messages = await prisma.contactMessage.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
  });
  return NextResponse.json({ messages });
}

const patchMsgSchema = z.object({
  id: z.string().min(1),
  status: z.enum(["NEW", "READ", "REPLIED", "ARCHIVED"]),
  adminReply: z.string().max(4000).optional(),
});

export async function PATCH(request: Request) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Origine non autorisée." }, { status: 403 });
  }

  const { user, errorResponse } = await requireAdmin(PERMISSIONS.CONTENT_MANAGE);
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json();
    const parsed = patchMsgSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Données invalides." }, { status: 400 });
    }

    const updated = await prisma.contactMessage.update({
      where: { id: parsed.data.id },
      data: {
        status: parsed.data.status,
        ...(parsed.data.adminReply !== undefined
          ? { adminReply: parsed.data.adminReply }
          : {}),
      },
    });

    await logAdminAction({
      adminUserId: user.id,
      action: "CONTACT_MESSAGE_UPDATE",
      entityType: "ContactMessage",
      entityId: updated.id,
      ipAddress: getClientIp(request.headers),
    });

    return NextResponse.json({ message: updated });
  } catch (err) {
    console.error("[API admin messages PATCH]", err);
    return NextResponse.json(
      { error: "Erreur mise à jour message." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Origine non autorisée." }, { status: 403 });
  }

  const { user, errorResponse } = await requireAdmin(PERMISSIONS.CONTENT_MANAGE);
  if (errorResponse) return errorResponse;

  try {
    const url = new URL(request.url);
    const id = url.searchParams.get("id")?.trim();
    if (!id) {
      return NextResponse.json({ error: "ID message requis." }, { status: 400 });
    }

    await prisma.contactMessage.delete({ where: { id } });
    await logAdminAction({
      adminUserId: user.id,
      action: "CONTACT_MESSAGE_DELETE",
      entityType: "ContactMessage",
      entityId: id,
      ipAddress: getClientIp(request.headers),
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[API admin messages DELETE]", err);
    return NextResponse.json(
      { error: "Erreur lors de la suppression du message." },
      { status: 500 }
    );
  }
}
