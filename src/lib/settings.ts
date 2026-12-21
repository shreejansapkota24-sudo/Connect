import { cache } from "react";
import { unstable_cache } from "next/cache";
import { hasDb, prisma } from "./db";
import { siteConfig } from "@/config/site";

export type SettingDef = {
  group: string;
  label: string;
  type: "text" | "long" | "select" | "bool" | "color" | "image" | "url" | "email" | "number";
  def: string;
  options?: string[];
  help?: string;
};

export const SETTINGS = {
  // Distribution
  distributionMode: { group: "Distribution", label: "Distribution mode", type: "select", options: ["TEST", "LIVE"], def: "TEST", help: "TEST = APK / TestFlight links. LIVE = Google Play / App Store badges everywhere on the site. Store URLs are set per app under Builds → Apps." },
  betaPageVisible: { group: "Distribution", label: "Show the Beta page", type: "bool", def: "true", help: "Switch off after launch to hide /beta (visitors see a friendly notice)." },
  betaGated: { group: "Distribution", label: "Gate beta downloads with an invite code", type: "bool", def: "false", help: "Owner decision: public (off) or invite-only (on). When on, /beta and test downloads need the code below." },
  betaCode: { group: "Distribution", label: "Beta invite code", type: "text", def: "", help: "Share this with testers. Change it any time to lock out old testers." },
  easUrl: { group: "Distribution", label: "Expo / EAS internal build link (optional)", type: "url", def: "" },

  // Brand
  siteName: { group: "Brand", label: "Site name", type: "text", def: "Connect" },
  brandColor: { group: "Brand", label: "Brand (orange) colour", type: "color", def: "#F25400", help: "Use the exact orange of the apps. Lighter/darker shades are derived automatically." },
  logoUrl: { group: "Brand", label: "Logo (SVG or PNG)", type: "image", def: "/connect-logo.png" },
  ogImage: { group: "Brand", label: "Default share image (1200×630)", type: "image", def: "/images/hero.jpg" },

  // Contact
  companyName: { group: "Contact & company", label: "Company / developer name", type: "text", def: siteConfig.legalName },
  contactEmail: { group: "Contact & company", label: "Public contact email", type: "email", def: siteConfig.legal.email },
  supportEmail: { group: "Contact & company", label: "Support email (shown to store reviewers)", type: "email", def: siteConfig.legal.supportEmail },
  notifyEmail: { group: "Contact & company", label: "Team notification email (form submissions go here)", type: "email", def: "" },
  responseTime: { group: "Contact & company", label: "Support response time", type: "text", def: siteConfig.legal.responseTimeEn },
  phone: { group: "Contact & company", label: "Phone", type: "text", def: siteConfig.legal.phone },
  address: { group: "Contact & company", label: "Address", type: "long", def: siteConfig.legal.addressEn },
  whatsapp: { group: "Contact & company", label: "WhatsApp / Viber chat link", type: "url", def: siteConfig.legal.whatsappUrl, help: "e.g. https://wa.me/97798XXXXXXXX" },
  mapsEmbed: { group: "Contact & company", label: "Google Maps embed URL", type: "url", def: siteConfig.legal.mapsEmbedUrl },

  // Social
  facebook: { group: "Social links", label: "Facebook URL", type: "url", def: siteConfig.socials.facebook },
  instagram: { group: "Social links", label: "Instagram URL", type: "url", def: siteConfig.socials.instagram },
  tiktok: { group: "Social links", label: "TikTok URL", type: "url", def: siteConfig.socials.tiktok },
  youtube: { group: "Social links", label: "YouTube URL", type: "url", def: siteConfig.socials.youtube },

  // Stats
  statGuides: { group: "Home page numbers", label: "Guides verified", type: "text", def: String(siteConfig.stats.verifiedGuides) },
  statDestinations: { group: "Home page numbers", label: "Destinations covered", type: "text", def: String(siteConfig.stats.destinationsCovered) },
  statTrips: { group: "Home page numbers", label: "Trips booked", type: "text", def: String(siteConfig.stats.tripsBooked) },

  // SEO + analytics
  siteUrl: { group: "SEO & analytics", label: "Public site URL", type: "url", def: siteConfig.siteUrl, help: "Leave empty to use NEXT_PUBLIC_SITE_URL. Used for QR codes, sitemap and share cards." },
  seoDescription: { group: "SEO & analytics", label: "Default meta description", type: "long", def: "Connect is Nepal's tourism marketplace linking travellers with verified local guides." },
  gaId: { group: "SEO & analytics", label: "Google Analytics ID (G-XXXXXXX)", type: "text", def: siteConfig.analytics.gaId, help: "Loaded only after the visitor accepts the cookie banner." },
  metaPixelId: { group: "SEO & analytics", label: "Meta Pixel ID (optional)", type: "text", def: "" },
  newsletterEnabled: { group: "SEO & analytics", label: "Show footer newsletter sign-up", type: "bool", def: "true" },
} as const satisfies Record<string, SettingDef>;

export type SettingKey = keyof typeof SETTINGS;
export type Settings = Record<SettingKey, string>;

const loadRows = unstable_cache(async () => prisma.setting.findMany(), ["cms-settings"], { tags: ["cms"], revalidate: 300 });

export const getSettings = cache(async (): Promise<Settings> => {
  let rows: { key: string; value: string }[] = [];
  if (hasDb) {
    try {
      rows = await loadRows();
    } catch {
      /* DB unavailable – use defaults */
    }
  }
  const out = {} as Settings;
  for (const k of Object.keys(SETTINGS) as SettingKey[]) out[k] = SETTINGS[k].def;
  for (const r of rows) if (r.key in SETTINGS && r.value !== "") (out as Record<string, string>)[r.key] = r.value;
  return out;
});

export function siteUrl(s?: Settings): string {
  const candidate = (s?.siteUrl || siteConfig.siteUrl).trim();
  const isStaleHost = !candidate || /localhost|127\.0\.0\.1|vercel\.app/i.test(candidate);
  const resolved = isStaleHost ? siteConfig.siteUrl : candidate;
  return resolved.replace(/\/+$/, "");
}

export const HOME_SECTIONS = [
  { id: "hero", label: "Hero (headline + download buttons)" },
  { id: "stats", label: "Quick stats strip" },
  { id: "features", label: "Services / features" },
  { id: "destinations", label: "Popular destinations" },
  { id: "guide", label: "Become a Guide banner" },
  { id: "safety", label: "Safety & trust" },
  { id: "sponsors", label: "Sponsors" },
  { id: "testimonials", label: "Testimonials" },
  { id: "faq", label: "FAQ teaser" },
  { id: "cta", label: "Final call-to-action" },
] as const;

export type HomeSectionState = { id: string; visible: boolean };

/** Section order/visibility is stored as JSON in the "homeSections" setting. */
export async function getHomeSections(): Promise<HomeSectionState[]> {
  let raw = "";
  if (hasDb) {
    try {
      const rows = await loadRows();
      raw = rows.find((r) => r.key === "homeSections")?.value ?? "";
    } catch {}
  }
  let saved: HomeSectionState[] = [];
  try {
    saved = raw ? JSON.parse(raw) : [];
  } catch {}
  const known = new Set<string>(HOME_SECTIONS.map((s) => s.id));
  const out = saved.filter((s) => known.has(s.id));
  for (const s of HOME_SECTIONS) if (!out.find((o) => o.id === s.id)) out.push({ id: s.id, visible: true });
  return out;
}
