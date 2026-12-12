import { hasDb } from "./db";
import { getSettings, siteUrl, type Settings } from "./settings";
import { getT, type T } from "./content";
import { getApps, type AppData } from "./data";
import { getMode, type Mode } from "./distribution";
import { siteConfig } from "@/config/site";
import type { Locale } from "./i18n";

export type Ctx = { locale: Locale; settings: Settings; t: T; mode: Mode; apps: AppData[]; base: string };

/** Build AppData directly from config/site.ts when DB is not connected (or merge config URLs cleanly). */
function configApps(): AppData[] {
  const entries = [
    { slug: "user", cfg: siteConfig.apps.user },
    { slug: "guide", cfg: siteConfig.apps.guide },
  ] as const;
  return entries.map(({ slug, cfg }) => {
    const androidBuild = cfg.apkUrl
      ? {
          id: `cfg-${slug}-android`,
          appId: slug,
          platform: "ANDROID" as const,
          version: cfg.version,
          buildNumber: cfg.buildNumber,
          notesEn: "",
          notesNe: "",
          knownIssues: "",
          mandatory: false,
          isLatest: true,
          hasFile: false,
          fileName: `${slug}-${cfg.version}.apk`,
          externalUrl: cfg.apkUrl,
          sizeBytes: 0,
          sha256: cfg.sha256,
          releasedAt: `${cfg.updatedAt}T00:00:00.000Z`,
        }
      : null;
    return {
      id: slug,
      slug,
      nameEn: cfg.nameEn,
      nameNe: cfg.nameNe,
      descEn: cfg.taglineEn,
      descNe: cfg.taglineNe,
      iconUrl: "/connect-logo.png",
      screenshots: slug === "user" ? ["/screenshots/user-home.png", "/screenshots/user-chat.png"] : ["/screenshots/guide-dashboard.png"],
      minAndroid: cfg.minAndroid,
      minIos: cfg.minIos,
      playStoreUrl: cfg.playStoreUrl,
      appStoreUrl: cfg.appStoreUrl,
      testflightUrl: cfg.testflightUrl,
      builds: androidBuild ? [androidBuild] : [],
      latestAndroid: androidBuild,
      latestIos: null,
    };
  });
}

/** Everything a public page needs: settings, translator, distribution mode and apps. */
export async function siteCtx(locale: Locale): Promise<Ctx> {
  const fallback = configApps();
  const [settings, t, apps] = await Promise.all([getSettings(), getT(locale), hasDb ? getApps().catch(() => fallback) : Promise.resolve(fallback)]);
  return { locale, settings, t, mode: getMode(settings), apps: apps.length ? apps : fallback, base: siteUrl(settings) };
}
