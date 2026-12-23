import type { AppData, BuildData } from "./data";
import type { Settings } from "./settings";
import { siteConfig } from "@/config/site";

export type Platform = "android" | "ios";
export type Mode = "TEST" | "LIVE";

export function getMode(s: Settings): Mode {
  return s.distributionMode === "LIVE" ? "LIVE" : "TEST";
}

export type Target = { url: string; kind: "file" | "external" | "testflight" | "store" };

/**
 * Where does a download button for (app, platform) go right now?
 *  TEST → latest published APK (hosted file or external link) / TestFlight link or latest iOS build link
 *  LIVE → Google Play / App Store URL entered in admin
 * Returns null when nothing is configured yet (callers fall back to the beta / download pages).
 */
export function resolveTarget(app: AppData, platform: Platform, mode: Mode): Target | null {
  if (mode === "LIVE") {
    const url = platform === "android" ? app.playStoreUrl : app.appStoreUrl;
    return url ? { url, kind: "store" } : null;
  }
  if (platform === "android") {
    const b = app.latestAndroid;
    if (b?.hasFile) return { url: `/dl/${b.id}`, kind: "file" };
    if (b?.externalUrl) return { url: b.externalUrl, kind: "external" };
    const cfgUrl = siteConfig.apps[app.slug === "guide" ? "guide" : "user"].apkUrl;
    return cfgUrl ? { url: cfgUrl, kind: "external" } : null;
  }
  if (app.testflightUrl) return { url: app.testflightUrl, kind: "testflight" };
  const b = app.latestIos;
  if (b?.externalUrl) return { url: b.externalUrl, kind: "testflight" };
  const cfgIos = siteConfig.apps[app.slug === "guide" ? "guide" : "user"].testflightUrl;
  return cfgIos ? { url: cfgIos, kind: "testflight" } : null;
}

export function latestBuild(app: AppData, platform: Platform): BuildData | null {
  return platform === "android" ? app.latestAndroid : app.latestIos;
}

export function detectPlatform(ua: string | null): Platform | "other" {
  const u = (ua ?? "").toLowerCase();
  if (/android/.test(u)) return "android";
  if (/iphone|ipad|ipod/.test(u)) return "ios";
  return "other";
}
