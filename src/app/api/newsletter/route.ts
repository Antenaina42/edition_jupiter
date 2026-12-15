import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifySameOrigin } from "@/lib/auth";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { newsletterSchema } from "@/lib/validation";

export async function POST(request: Request) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Origine non autorisée." }, { status: 403 });
  }

  const ip = getClientIp(request.headers);
  const rl = checkRateLimit(`newsletter:${ip}`, 10, 15 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Trop de requêtes. Réessayez plus tard." },
      { status: 429 }
    );
  }

  try {
    const body = await request.json();
    const parsed = newsletterSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Email invalide." },
        { status: 400 }
      );
    }

    await prisma.newsletterSubscriber.upsert({
      where: { email: parsed.data.email },
      update: { status: "ACTIVE", source: parsed.data.source },
      create: {
        email: parsed.data.email,
        status: "ACTIVE",
        source: parsed.data.source,
      },
    });

    return NextResponse.json(
      { message: "Bienvenue en orbite ! Votre inscription à la newsletter est confirmée." },
      { status: 201 }
    );
  } catch (err) {
    console.error("[API newsletter POST]", err);
    return NextResponse.json(
      { error: "Erreur lors de l'inscription à la newsletter." },
      { status: 500 }
    );
  }
}
