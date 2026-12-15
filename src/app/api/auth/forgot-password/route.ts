import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { generateOpaqueToken, hashOpaqueToken, verifySameOrigin } from "@/lib/auth";
import { sendPasswordResetEmail } from "@/lib/email";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { forgotPasswordSchema } from "@/lib/validation";

export async function POST(request: Request) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Origine non autorisée." }, { status: 403 });
  }

  const ip = getClientIp(request.headers);
  const rl = checkRateLimit(`forgot:${ip}`, 5, 15 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Trop de demandes. Veuillez réessayer dans 15 minutes." },
      { status: 429 }
    );
  }

  try {
    const body = await request.json();
    const parsed = forgotPasswordSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Adresse email invalide." },
        { status: 400 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { email: parsed.data.email },
    });

    if (user && user.isActive && !user.deletedAt) {
      const rawToken = generateOpaqueToken();
      const tokenHash = hashOpaqueToken(rawToken);
      const expires = new Date(Date.now() + 60 * 60 * 1000);

      await prisma.user.update({
        where: { id: user.id },
        data: { resetTokenHash: tokenHash, resetTokenExpires: expires },
      });

      const baseUrl =
        process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, "") ||
        "http://localhost:3000";
      const resetUrl = `${baseUrl}/reinitialiser-mot-de-passe?token=${rawToken}`;

      await sendPasswordResetEmail({
        to: user.email,
        firstName: user.firstName,
        resetUrl,
      });
    }

    return NextResponse.json({
      message:
        "Si un compte correspond à cet email, un lien de réinitialisation vient d'être envoyé.",
    });
  } catch (err) {
    console.error("[API forgot-password]", err);
    return NextResponse.json(
      { error: "Erreur lors du traitement de la demande." },
      { status: 500 }
    );
  }
}
