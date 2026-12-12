export const LOCALES = ["en", "ne"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "en";

export function isLocale(v: string | undefined | null): v is Locale {
  return v === "en" || v === "ne";
}

/** Build a public URL path for a locale. English is unprefixed (/download), Nepali is /ne/download. */
export function href(locale: Locale, path: string): string {
  const p = path.startsWith("/") ? path : `/${path}`;
  if (locale === "en") return p;
  return p === "/" ? "/ne" : `/ne${p}`;
}

/** Choose the localized value; falls back to English when the Nepali field is empty. */
export function pick(locale: Locale, en: string | null | undefined, ne: string | null | undefined): string {
  return (locale === "ne" ? ne || en : en) || "";
}

const NE_DIGITS = ["०", "१", "२", "३", "४", "५", "६", "७", "८", "९"];
/** Show digits in Devanagari when the page is in Nepali. */
export function digits(locale: Locale, s: string | number): string {
  const str = String(s);
  return locale === "ne" ? str.replace(/\d/g, (d) => NE_DIGITS[Number(d)]) : str;
}

export function formatDate(locale: Locale, d: Date | string | number): string {
  const date = new Date(d);
  const out = date.toLocaleDateString(locale === "ne" ? "ne-NP" : "en-GB", { year: "numeric", month: "short", day: "numeric" });
  return out;
}

export function formatBytes(n: number | bigint): string {
  const b = Number(n);
  if (!b) return "–";
  if (b < 1024 * 1024) return `${(b / 1024).toFixed(0)} KB`;
  if (b < 1024 * 1024 * 1024) return `${(b / 1024 / 1024).toFixed(1)} MB`;
  return `${(b / 1024 / 1024 / 1024).toFixed(2)} GB`;
}
