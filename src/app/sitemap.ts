import type { MetadataRoute } from "next";
import { getSettings, siteUrl } from "@/lib/settings";
import { loadBlogPosts } from "@/lib/public-data";
import { GUIDES } from "@/data/guides";
import { DESTINATIONS } from "@/data/destinations";
import { GUIDE_SPECIALTIES } from "@/data/guide-specialties";
import { href } from "@/lib/i18n";

export const dynamic = "force-dynamic";

const PAGES = [
  "/",
  "/download",
  "/beta",
  "/tourists",
  "/guides",
  "/trip-planner",
  "/trips",
  "/how-it-works",
  "/safety",
  "/destinations",
  "/advertise",
  "/about",
  "/blog",
  "/help",
  "/contact",
  "/terms",
  "/privacy",
  "/delete-account",
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const settings = await getSettings();
  const base = siteUrl(settings);
  const posts = await loadBlogPosts();
  const paths = [
    ...PAGES.filter((p) => p !== "/beta" || settings.betaPageVisible === "true"),
    ...DESTINATIONS.map((d) => `/destinations/${d.slug}`),
    ...GUIDE_SPECIALTIES.map((s) => `/guides/specialties/${s.slug}`),
    ...GUIDES.map((g) => `/guides/${g.slug}`),
    ...posts.map((p) => `/blog/${p.slug}`),
  ];

  return paths.map((p) => ({
    url: `${base}${href("en", p)}`,
    changeFrequency: p === "/" ? "weekly" : "monthly",
    priority:
      p === "/"
        ? 1
        : p === "/download" || p === "/guides" || p === "/trips" || p === "/trip-planner"
          ? 0.9
          : p.startsWith("/destinations/") || p.startsWith("/guides/specialties/")
            ? 0.85
            : 0.6,
    alternates: { languages: { en: `${base}${href("en", p)}`, ne: `${base}${href("ne", p)}` } },
  }));
}
