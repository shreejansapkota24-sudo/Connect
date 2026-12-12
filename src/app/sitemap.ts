import type { MetadataRoute } from "next";
import { getSettings, siteUrl } from "@/lib/settings";
import { getPosts } from "@/lib/data";
import { href } from "@/lib/i18n";

export const dynamic = "force-dynamic";

const PAGES = ["/", "/download", "/beta", "/tourists", "/guides", "/how-it-works", "/safety", "/destinations", "/advertise", "/about", "/blog", "/help", "/contact", "/terms", "/privacy", "/delete-account"];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const settings = await getSettings();
  const base = siteUrl(settings);
  const posts = await getPosts().catch(() => []);
  const paths = [...PAGES.filter((p) => p !== "/beta" || settings.betaPageVisible === "true"), ...posts.map((p) => `/blog/${p.slug}`)];
  return paths.map((p) => ({
    url: `${base}${href("en", p)}`,
    changeFrequency: p === "/" ? "weekly" : "monthly",
    priority: p === "/" ? 1 : p === "/download" ? 0.9 : 0.6,
    alternates: { languages: { en: `${base}${href("en", p)}`, ne: `${base}${href("ne", p)}` } },
  }));
}
