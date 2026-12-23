import { NextRequest, NextResponse } from "next/server";
import { getApps } from "@/lib/data";
import { getSettings } from "@/lib/settings";
import { detectPlatform, getMode, resolveTarget, type Platform } from "@/lib/distribution";
import { hasBetaAccess } from "@/lib/beta";
import { trackEvent } from "@/lib/track";
import { siteConfig } from "@/config/site";

export const dynamic = "force-dynamic";

/** Local redirect that respects the visitor's language cookie. */
export function localRedirect(req: NextRequest, path: string, status = 302) {
  const ne = req.cookies.get("locale")?.value === "ne";
  const p = ne ? (path === "/" ? "/ne" : `/ne${path}`) : path;
  return NextResponse.redirect(new URL(p, req.nextUrl.origin), status);
}

/**
 * Central download router used by every button, QR code and short link.
 * The destination depends on the admin "distribution mode", so flipping TEST → LIVE
 * changes every button on the site without touching code.
 */
export async function routeDownload(req: NextRequest, appSlug: string, platformParam: string, src: string) {
  const [settings, apps] = await Promise.all([getSettings(), getApps().catch(() => [])]);
  const mode = getMode(settings);
  const platform: Platform | "other" =
    platformParam === "android" || platformParam === "ios" ? platformParam : detectPlatform(req.headers.get("user-agent"));
  if (platform === "other") return localRedirect(req, "/download");

  const validSlug = appSlug === "guide" ? "guide" : appSlug === "user" ? "user" : null;
  const app = apps.find((a) => a.slug === appSlug);

  if (mode === "TEST" && !(await hasBetaAccess(settings))) return localRedirect(req, "/beta");

  let target = app ? resolveTarget(app, platform, mode) : null;
  if (!target && validSlug && mode === "TEST" && platform === "android") {
    const fallbackUrl = siteConfig.apps[validSlug].apkUrl;
    if (fallbackUrl) target = { url: fallbackUrl, kind: "external" };
  }
  if (!target && validSlug && mode === "TEST" && platform === "ios") {
    const fallbackIos = siteConfig.apps[validSlug].testflightUrl;
    if (fallbackIos) target = { url: fallbackIos, kind: "testflight" };
  }
  if (!app && !validSlug) return localRedirect(req, "/download");

  await trackEvent({ type: src === "qr" ? "qr_scan" : "download", app: app?.slug || validSlug || appSlug, platform, label: src, mode });
  if (!target) {
    return localRedirect(req, mode === "TEST" ? (platform === "ios" ? "/beta#ios-invite" : "/beta") : "/download");
  }
  if (target.url.startsWith("/")) return NextResponse.redirect(new URL(target.url, req.nextUrl.origin), 302);
  return NextResponse.redirect(target.url, 302);
}
