"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { getSettings } from "@/lib/settings";
import { BETA_COOKIE, betaToken } from "@/lib/beta";
import { href, isLocale } from "@/lib/i18n";
import { rateLimit } from "@/lib/ratelimit";

export async function unlockBeta(formData: FormData) {
  const l = String(formData.get("locale") || "en");
  const locale = isLocale(l) ? l : "en";
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0].trim() || "local";
  const back = href(locale, "/beta");
  if (!rateLimit(`beta:${ip}`, 8, 10 * 60_000)) redirect(`${back}?bad=1`);

  const settings = await getSettings();
  const code = String(formData.get("code") || "").trim();
  if (settings.betaCode && code === settings.betaCode) {
    (await cookies()).set(BETA_COOKIE, betaToken(settings.betaCode), { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 24 * 30 });
    redirect(back);
  }
  redirect(`${back}?bad=1`);
}
