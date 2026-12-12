import nodemailer from "nodemailer";

let transporter: nodemailer.Transporter | null = null;

function getTransport() {
  if (!process.env.SMTP_HOST) return null;
  transporter ??= nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: Number(process.env.SMTP_PORT) === 465,
    auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
  });
  return transporter;
}

export async function sendMail(opts: { to: string; subject: string; text: string; replyTo?: string }) {
  if (!opts.to) return;
  const t = getTransport();
  if (!t) {
    console.log(`\n[mail:dev] To: ${opts.to}\n[mail:dev] Subject: ${opts.subject}\n${opts.text}\n`);
    return;
  }
  try {
    await t.sendMail({ from: process.env.SMTP_FROM || "Connect <no-reply@connect.example>", ...opts });
  } catch (e) {
    console.error("[mail] send failed:", (e as Error).message);
  }
}
