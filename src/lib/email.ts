import nodemailer from "nodemailer";
import { formatMGA, JUPITER_BRAND } from "./constants";

interface EmailOptions {
  to: string;
  subject: string;
  html: string;
  text: string;
}

function createTransporter() {
  const host = process.env.SMTP_HOST?.trim();
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS?.trim();
  if (!host || !user || !pass) {
    return null;
  }

  const port = Number(process.env.SMTP_PORT || 587);
  const secure = (process.env.SMTP_SECURE || "false").toLowerCase() === "true";

  return nodemailer.createTransport({
    host,
    port,
    secure,
    auth: { user, pass },
  });
}

export async function sendTransactionalEmail(options: EmailOptions): Promise<{
  sent: boolean;
  reason?: string;
}> {
  const transporter = createTransporter();
  if (!transporter) {
    console.info(
      `[Email non envoyé — SMTP non configuré] Destinataire=${options.to} | Sujet="${options.subject}"`
    );
    return { sent: false, reason: "SMTP_NOT_CONFIGURED" };
  }

  const from =
    process.env.SMTP_FROM?.trim() ||
    `${JUPITER_BRAND.name} <${JUPITER_BRAND.email}>`;

  try {
    await transporter.sendMail({
      from,
      to: options.to,
      subject: options.subject,
      html: options.html,
      text: options.text,
    });
    return { sent: true };
  } catch (err) {
    console.error("[Erreur SMTP]", err);
    return {
      sent: false,
      reason: err instanceof Error ? err.message : "SMTP_ERROR",
    };
  }
}

export async function sendOrderCreatedEmail(params: {
  to: string;
  customerName: string;
  orderNumber: string;
  totalMinor: number;
  paymentMethodLabel: string;
  items: { title: string; quantity: number; lineTotalMinor: number }[];
}) {
  const rows = params.items
    .map(
      (i) =>
        `<tr><td style="padding:8px 0;border-bottom:1px solid #eee;">${i.title} × ${i.quantity}</td><td style="padding:8px 0;border-bottom:1px solid #eee;text-align:right;">${formatMGA(i.lineTotalMinor)}</td></tr>`
    )
    .join("");

  const html = `
    <div style="font-family:Inter,Arial,sans-serif;max-width:600px;margin:0 auto;color:#24212B;background:#FFFFFF;padding:24px;border:1px solid #E9E4F2;border-radius:14px;">
      <h2 style="color:#A77CC3;margin-top:0;">Maison d'Édition Jupiter</h2>
      <p>Bonjour ${params.customerName},</p>
      <p>Votre commande <strong>${params.orderNumber}</strong> a bien été enregistrée et est en attente de confirmation de paiement (${params.paymentMethodLabel}).</p>
      <table style="width:100%;border-collapse:collapse;margin:16px 0;">${rows}</table>
      <p style="font-size:18px;font-weight:700;text-align:right;">Total : ${formatMGA(params.totalMinor)}</p>
      <p style="color:#5F596E;font-size:13px;">${JUPITER_BRAND.motto}<br/>${JUPITER_BRAND.address} — ${JUPITER_BRAND.email}</p>
    </div>
  `;

  return sendTransactionalEmail({
    to: params.to,
    subject: `Commande ${params.orderNumber} enregistrée — Maison d'Édition Jupiter`,
    html,
    text: `Bonjour ${params.customerName}, votre commande ${params.orderNumber} de ${formatMGA(params.totalMinor)} est enregistrée (paiement: ${params.paymentMethodLabel}).`,
  });
}

export async function sendPaymentConfirmedEmail(params: {
  to: string;
  customerName: string;
  orderNumber: string;
  totalMinor: number;
}) {
  const html = `
    <div style="font-family:Inter,Arial,sans-serif;max-width:600px;margin:0 auto;color:#24212B;background:#FFFFFF;padding:24px;border:1px solid #E9E4F2;border-radius:14px;">
      <h2 style="color:#A77CC3;margin-top:0;">Paiement confirmé — Maison d'Édition Jupiter</h2>
      <p>Bonjour ${params.customerName},</p>
      <p>Nous avons bien reçu la confirmation de votre paiement pour la commande <strong>${params.orderNumber}</strong> d'un montant de <strong>${formatMGA(params.totalMinor)}</strong>.</p>
      <p>Notre équipe prépare votre colis avec soin. Vous pouvez suivre l'avancement de la livraison depuis votre espace client.</p>
      <p style="color:#5F596E;font-size:13px;">${JUPITER_BRAND.motto}<br/>${JUPITER_BRAND.email} — ${JUPITER_BRAND.phonePrimary}</p>
    </div>
  `;

  return sendTransactionalEmail({
    to: params.to,
    subject: `Paiement confirmé pour la commande ${params.orderNumber}`,
    html,
    text: `Bonjour ${params.customerName}, le paiement de votre commande ${params.orderNumber} (${formatMGA(params.totalMinor)}) est confirmé.`,
  });
}

export async function sendPasswordResetEmail(params: {
  to: string;
  firstName: string;
  resetUrl: string;
}) {
  const html = `
    <div style="font-family:Inter,Arial,sans-serif;max-width:600px;margin:0 auto;color:#24212B;background:#FFFFFF;padding:24px;border:1px solid #E9E4F2;border-radius:14px;">
      <h2 style="color:#A77CC3;margin-top:0;">Réinitialisation de votre mot de passe</h2>
      <p>Bonjour ${params.firstName},</p>
      <p>Vous avez demandé la réinitialisation du mot de passe de votre compte Maison d'Édition Jupiter.</p>
      <p style="margin:24px 0;"><a href="${params.resetUrl}" style="background:#A77CC3;color:#FFFFFF;padding:12px 22px;border-radius:999px;text-decoration:none;font-weight:600;">Définir un nouveau mot de passe</a></p>
      <p style="font-size:13px;color:#5F596E;">Ce lien expire dans 1 heure. Si vous n'êtes pas à l'origine de cette demande, ignorez cet email.</p>
    </div>
  `;

  return sendTransactionalEmail({
    to: params.to,
    subject: "Réinitialisation de mot de passe — Maison d'Édition Jupiter",
    html,
    text: `Bonjour ${params.firstName}, réinitialisez votre mot de passe via ce lien (valide 1h) : ${params.resetUrl}`,
  });
}
