import type { MetadataRoute } from "next";
import { getSettings, siteUrl } from "@/lib/settings";

export const dynamic = "force-dynamic";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const base = siteUrl(await getSettings());
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/api/", "/go/", "/dl/", "/beta"] }],
    sitemap: `${base}/sitemap.xml`,
    host: base,
  };
}
