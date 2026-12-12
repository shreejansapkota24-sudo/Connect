import type { Metadata } from "next";
import { siteCtx, type Ctx } from "./site";
import { href, isLocale } from "./i18n";
import type { ContentKey } from "./content-defaults";

/** generateMetadata factory for simple pages whose title/description come from CMS copy keys. */
export function simpleMeta(path: string, titleKey: ContentKey, descKey?: ContentKey) {
  return async ({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> => {
    const { locale } = await params;
    if (!isLocale(locale)) return {};
    const ctx = await siteCtx(locale);
    return pageMeta(ctx, { path, title: ctx.t(titleKey), description: descKey ? ctx.t(descKey) : undefined });
  };
}

/** Per-page metadata: title/description, canonical, hreflang (en/ne), Open Graph and Twitter cards. */
export function pageMeta(ctx: Ctx, opts: { path: string; title?: string; description?: string; image?: string; absoluteTitle?: boolean; type?: "website" | "article" }): Metadata {
  const { locale, settings, base } = ctx;
  const url = `${base}${href(locale, opts.path)}`;
  const description = opts.description || settings.seoDescription;
  const imgRaw = opts.image || "/opengraph-image";
  const image = imgRaw.startsWith("http") ? imgRaw : `${base}${imgRaw}`;
  const title = opts.title ? (opts.absoluteTitle ? { absolute: opts.title } : opts.title) : undefined;
  const ogTitle = opts.title ? (opts.absoluteTitle ? opts.title : `${opts.title} | ${settings.siteName}`) : settings.siteName;
  return {
    title,
    description,
    alternates: {
      canonical: url,
      languages: {
        en: `${base}${href("en", opts.path)}`,
        ne: `${base}${href("ne", opts.path)}`,
        "x-default": `${base}${href("en", opts.path)}`,
      },
    },
    openGraph: {
      type: opts.type ?? "website",
      url,
      siteName: settings.siteName,
      title: ogTitle,
      description,
      locale: locale === "ne" ? "ne_NP" : "en_US",
      images: [{ url: image, width: 1200, height: 630 }],
    },
    twitter: { card: "summary_large_image", title: ogTitle, description, images: [image] },
  };
}
