import { getSettings, siteUrl, type Settings } from "./settings";
import { getT, type T } from "./content";
import { getApps, type AppData } from "./data";
import { getMode, type Mode } from "./distribution";
import { SEED_APPS } from "./seed-data";
import type { Locale } from "./i18n";

export type Ctx = { locale: Locale; settings: Settings; t: T; mode: Mode; apps: AppData[]; base: string };

const fallbackApps: AppData[] = SEED_APPS.map((a) => ({
  id: a.slug,
  slug: a.slug,
  nameEn: a.nameEn,
  nameNe: a.nameNe,
  descEn: a.descEn,
  descNe: a.descNe,
  iconUrl: "",
  screenshots: [],
  minAndroid: "Android 8.0+",
  minIos: "iOS 15+",
  playStoreUrl: "",
  appStoreUrl: "",
  testflightUrl: "",
  builds: [],
  latestAndroid: null,
  latestIos: null,
}));

/** Everything a public page needs: settings, translator, distribution mode and apps. */
export async function siteCtx(locale: Locale): Promise<Ctx> {
  const [settings, t, apps] = await Promise.all([getSettings(), getT(locale), getApps().catch(() => fallbackApps)]);
  return { locale, settings, t, mode: getMode(settings), apps: apps.length ? apps : fallbackApps, base: siteUrl(settings) };
}
