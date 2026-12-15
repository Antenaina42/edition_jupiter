import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifySameOrigin } from "@/lib/auth";
import { sendTransactionalEmail } from "@/lib/email";
import { JUPITER_BRAND } from "@/lib/constants";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { contactSchema } from "@/lib/validation";

export async function POST(request: Request) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Origine non autorisée." }, { status: 403 });
  }

  const ip = getClientIp(request.headers);
  const rl = checkRateLimit(`contact:${ip}`, 6, 15 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Trop de messages envoyés. Réessayez dans quelques minutes." },
      { status: 429 }
    );
  }

  try {
    const body = await request.json();
    const parsed = contactSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Formulaire invalide." },
        { status: 400 }
      );
    }

    const msg = await prisma.contactMessage.create({
      data: {
        name: parsed.data.name,
        email: parsed.data.email,
        phone: parsed.data.phone,
        subject: parsed.data.subject,
        message: parsed.data.message,
      },
    });

    void sendTransactionalEmail({
      to: JUPITER_BRAND.email,
      subject: `[Contact Site] ${parsed.data.subject}`,
      text: `De : ${parsed.data.name} (${parsed.data.email} / ${parsed.data.phone || "-"})\n\n${parsed.data.message}`,
      html: `<p><strong>De :</strong> ${parsed.data.name} (${parsed.data.email} / ${parsed.data.phone || "-"})</p><p><strong>Sujet :</strong> ${parsed.data.subject}</p><p>${parsed.data.message.replace(/\n/g, "<br/>")}</p>`,
    });

    return NextResponse.json(
      {
        id: msg.id,
        message:
          "Votre message a bien été transmis à l'équipe Maison d'Édition Jupiter.",
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("[API contact POST]", err);
    return NextResponse.json(
      { error: "Erreur lors de l'envoi du message." },
      { status: 500 }
    );
  }
}
