import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashOpaqueToken, hashPassword, verifySameOrigin } from "@/lib/auth";
import { resetPasswordSchema } from "@/lib/validation";

export async function POST(request: Request) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Origine non autorisée." }, { status: 403 });
  }

  try {
    const body = await request.json();
    const parsed = resetPasswordSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Données invalides." },
        { status: 400 }
      );
    }

    const tokenHash = hashOpaqueToken(parsed.data.token);
    const user = await prisma.user.findFirst({
      where: {
        resetTokenHash: tokenHash,
        resetTokenExpires: { gt: new Date() },
        deletedAt: null,
        isActive: true,
      },
    });

    if (!user) {
      return NextResponse.json(
        { error: "Ce lien de réinitialisation est invalide ou expiré." },
        { status: 400 }
      );
    }

    const passwordHash = await hashPassword(parsed.data.password);
    await prisma.user.update({
      where: { id: user.id },
      data: {
        passwordHash,
        resetTokenHash: null,
        resetTokenExpires: null,
      },
    });

    return NextResponse.json({
      message: "Votre mot de passe a été réinitialisé avec succès.",
    });
  } catch (err) {
    console.error("[API reset-password]", err);
    return NextResponse.json(
      { error: "Erreur lors de la réinitialisation." },
      { status: 500 }
    );
  }
}
