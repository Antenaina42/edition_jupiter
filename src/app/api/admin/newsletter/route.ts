import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { logAdminAction, requireAdmin, verifySameOrigin } from "@/lib/auth";
import { PERMISSIONS } from "@/lib/constants";
import { getClientIp } from "@/lib/rate-limit";

const addSubscriberSchema = z.object({
  email: z.string().trim().email("Adresse email invalide").toLowerCase(),
  source: z.string().trim().max(60).default("admin"),
});

export async function GET() {
  const { errorResponse } = await requireAdmin(PERMISSIONS.CONTENT_MANAGE);
  if (errorResponse) return errorResponse;

  const subscribers = await prisma.newsletterSubscriber.findMany({
    orderBy: { subscribedAt: "desc" },
  });
  return NextResponse.json({ subscribers });
}

export async function POST(request: Request) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Origine non autorisée." }, { status: 403 });
  }

  const { user, errorResponse } = await requireAdmin(PERMISSIONS.CONTENT_MANAGE);
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json();
    const parsed = addSubscriberSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Email invalide." },
        { status: 400 }
      );
    }

    const subscriber = await prisma.newsletterSubscriber.upsert({
      where: { email: parsed.data.email },
      update: { status: "ACTIVE", source: parsed.data.source },
      create: {
        email: parsed.data.email,
        source: parsed.data.source,
        status: "ACTIVE",
      },
    });

    await logAdminAction({
      adminUserId: user.id,
      action: "NEWSLETTER_ADD",
      entityType: "NewsletterSubscriber",
      entityId: subscriber.id,
      details: { email: subscriber.email },
      ipAddress: getClientIp(request.headers),
    });

    return NextResponse.json({ subscriber }, { status: 201 });
  } catch (err) {
    console.error("[API admin newsletter POST]", err);
    return NextResponse.json(
      { error: "Erreur lors de l'ajout de l'abonné." },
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
      return NextResponse.json({ error: "ID abonné requis." }, { status: 400 });
    }

    await prisma.newsletterSubscriber.delete({ where: { id } });
    await logAdminAction({
      adminUserId: user.id,
      action: "NEWSLETTER_DELETE",
      entityType: "NewsletterSubscriber",
      entityId: id,
      ipAddress: getClientIp(request.headers),
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[API admin newsletter DELETE]", err);
    return NextResponse.json(
      { error: "Erreur lors de la suppression de l'abonné." },
      { status: 500 }
    );
  }
}
