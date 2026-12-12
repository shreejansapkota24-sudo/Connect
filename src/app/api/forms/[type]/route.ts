import { NextRequest, NextResponse } from "next/server";
import { writeFile } from "fs/promises";
import path from "path";
import { prisma } from "@/lib/db";
import { getSettings } from "@/lib/settings";
import { sendMail } from "@/lib/mail";
import { clientIp, rateLimit } from "@/lib/ratelimit";
import { bucketDir, IMAGE_TYPES, safeName } from "@/lib/storage";
import { trackEvent } from "@/lib/track";
import type { LeadType } from "@prisma/client";

export const dynamic = "force-dynamic";

type FieldRule = { required?: boolean; max?: number; kind?: "email" | "phone" | "text" | "bool" };

const FORMS: Record<string, { type: LeadType; label: string; fields: Record<string, FieldRule> }> = {
  contact: {
    type: "CONTACT",
    label: "Contact message",
    fields: { name: { required: true, max: 120 }, email: { required: true, kind: "email" }, subject: { max: 160 }, message: { required: true, max: 4000 } },
  },
  "beta-feedback": {
    type: "BETA_FEEDBACK",
    label: "Beta feedback / bug report",
    fields: { name: { required: true, max: 120 }, email: { required: true, kind: "email" }, app: { required: true, max: 20 }, device: { required: true, max: 120 }, os: { required: true, max: 60 }, message: { required: true, max: 4000 } },
  },
  "guide-prereg": {
    type: "GUIDE_PREREG",
    label: "Guide pre-registration",
    fields: { name: { required: true, max: 120 }, phone: { required: true, kind: "phone" }, email: { kind: "email" }, location: { required: true, max: 160 }, languages: { required: true, max: 200 }, experience: { max: 40 } },
  },
  sponsor: {
    type: "SPONSOR",
    label: "Sponsor enquiry",
    fields: { name: { required: true, max: 120 }, company: { required: true, max: 160 }, email: { required: true, kind: "email" }, phone: { kind: "phone" }, message: { required: true, max: 4000 } },
  },
  newsletter: { type: "NEWSLETTER", label: "Newsletter sign-up", fields: { email: { required: true, kind: "email" } } },
  "delete-account": {
    type: "DELETE_ACCOUNT",
    label: "Account deletion request",
    fields: { name: { max: 120 }, email: { required: true, kind: "email" }, phone: { kind: "phone" }, message: { max: 2000 }, confirm: { required: true, kind: "bool" } },
  },
  "ios-invite": { type: "IOS_INVITE", label: "iOS TestFlight invite request", fields: { name: { required: true, max: 120 }, email: { required: true, kind: "email" } } },
  notify: { type: "NEWSLETTER", label: "APK / Launch notification signup", fields: { email: { required: true, kind: "email" }, app: { max: 40 }, platform: { max: 20 } } },
  report: {
    type: "CONTACT",
    label: "Safety / Problem report",
    fields: { name: { required: true, max: 120 }, email: { required: true, kind: "email" }, category: { required: true, max: 80 }, message: { required: true, max: 4000 } },
  },
};

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE = /^[+\d][\d\s\-()]{5,19}$/;
const clean = (s: string) => s.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim();
const oneLine = (s: string) => s.replace(/[\r\n]+/g, " ");

export async function POST(req: NextRequest, { params }: { params: Promise<{ type: string }> }) {
  const { type } = await params;
  const form = FORMS[type];
  if (!form) return NextResponse.json({ ok: false, error: "unknown" }, { status: 404 });

  if (!rateLimit(`form:${type}:${clientIp(req)}`, 6, 10 * 60_000)) return NextResponse.json({ ok: false, error: "ratelimit" }, { status: 429 });

  let fd: FormData;
  try {
    fd = await req.formData();
  } catch {
    return NextResponse.json({ ok: false, error: "invalid" }, { status: 400 });
  }

  // Spam protection: honeypot + minimum fill time. Bots get a fake success.
  const started = Number(fd.get("_t") || 0);
  const age = Date.now() - started;
  if (String(fd.get("website") || "") !== "" || !started || age < 2500 || age > 1000 * 60 * 60 * 24) return NextResponse.json({ ok: true });

  const values: Record<string, string> = {};
  const errors: string[] = [];
  for (const [name, rule] of Object.entries(form.fields)) {
    let v = clean(String(fd.get(name) ?? ""));
    if (rule.kind === "bool") v = v === "on" || v === "true" ? "yes" : "";
    if (rule.required && !v) errors.push(name);
    if (v && rule.kind === "email" && !EMAIL.test(v)) errors.push(name);
    if (v && rule.kind === "phone" && !PHONE.test(v)) errors.push(name);
    if (v && rule.max && v.length > rule.max) v = v.slice(0, rule.max);
    values[name] = v;
  }
  if (type === "delete-account" && !values.email && !values.phone) errors.push("email");
  if (errors.length) return NextResponse.json({ ok: false, error: "validation", fields: errors }, { status: 422 });

  // Optional screenshot (beta feedback)
  let fileUrl = "";
  const file = fd.get("screenshot");
  if (type === "beta-feedback" && file instanceof File && file.size > 0) {
    const ext = path.extname(file.name).toLowerCase();
    if (!IMAGE_TYPES[ext] || ext === ".svg" || file.size > 5 * 1024 * 1024) return NextResponse.json({ ok: false, error: "validation", fields: ["screenshot"] }, { status: 422 });
    const stored = safeName(file.name);
    await writeFile(path.join(await bucketDir("private"), stored), Buffer.from(await file.arrayBuffer()));
    fileUrl = `/api/admin/private/${stored}`;
  }

  const { name = "", email = "", phone = "", message = "", ...extra } = values;
  try {
    await prisma.lead.create({ data: { type: form.type, name, email, phone, message, data: JSON.stringify(extra), fileUrl } });
  } catch (e) {
    // In demo mode without PostgreSQL connected, log the submission cleanly so the form still succeeds for visitors.
    console.log(`[forms:log-only] ${form.label}`, { name, email, phone, message: message.slice(0, 200), extra, dbNote: (e as Error).message.split("\n")[0] });
  }
  trackEvent({ type: "form", label: type });

  const settings = await getSettings();
  const team = settings.notifyEmail || process.env.TEAM_NOTIFY_EMAIL || settings.contactEmail;
  const lines = Object.entries(values).filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`);
  await sendMail({
    to: team,
    subject: oneLine(`[Connect website] ${form.label}${name ? " – " + name : ""}`),
    text: `${form.label}\n\n${lines.join("\n")}${fileUrl ? `\nscreenshot: attached in admin → Leads` : ""}\n`,
    replyTo: email || undefined,
  });
  if (email) {
    await sendMail({
      to: email,
      subject: `We received your ${form.label.toLowerCase()} – ${settings.siteName}`,
      text:
        type === "newsletter"
          ? `Thanks for subscribing to ${settings.siteName} updates!\n`
          : type === "delete-account"
            ? `Hello,\n\nWe have received your account deletion request. We will verify it and delete your account and data within 30 days, then confirm by email.\n\n– ${settings.siteName} team\n${settings.supportEmail}\n`
            : `Hello${name ? " " + name : ""},\n\nThank you for contacting ${settings.siteName}. We have received your message and will reply within ${settings.responseTime}.\n\n– ${settings.siteName} team\n`,
    });
  }
  return NextResponse.json({ ok: true });
}
