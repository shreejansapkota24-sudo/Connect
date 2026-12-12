import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { formatDate, href, isLocale, pick } from "@/lib/i18n";
import { siteCtx } from "@/lib/site";
import { pageMeta } from "@/lib/seo";
import { loadBlogPosts } from "@/lib/public-data";
import { PageHero } from "@/components/PageHero";
import { Photo } from "@/components/Photo";
import { Markdown } from "@/components/Markdown";
import { ShareButtons } from "@/components/ShareButtons";
import { JsonLd } from "@/components/JsonLd";

type P = { params: Promise<{ locale: string; slug: string }> };

async function find(slug: string) {
  return (await loadBlogPosts()).find((p) => p.slug === slug);
}

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isLocale(locale)) return {};
  const [ctx, post] = await Promise.all([siteCtx(locale), find(slug)]);
  if (!post) return {};
  return pageMeta(ctx, { path: `/blog/${slug}`, title: pick(locale, post.titleEn, post.titleNe), description: pick(locale, post.excerptEn, post.excerptNe), image: post.imageUrl || undefined, type: "article" });
}

export default async function PostPage({ params }: P) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const [ctx, post] = await Promise.all([siteCtx(locale), find(slug)]);
  if (!post) notFound();
  const { t, base } = ctx;
  const title = pick(locale, post.titleEn, post.titleNe);
  const url = `${base}${href(locale, `/blog/${slug}`)}`;
  return (
    <>
      <PageHero title={title} eyebrow={`${post.category} · ${formatDate(locale, post.publishedAt)}`} />
      <article className="section !pt-4">
        <div className="wrap max-w-3xl">
          {post.imageUrl && (
            <div className="relative mb-10 aspect-[16/9] overflow-hidden rounded-4xl shadow-card">
              <Photo src={post.imageUrl} alt={title} priority sizes="(min-width:768px) 768px, 100vw" />
            </div>
          )}
          <Markdown>{pick(locale, post.bodyEn, post.bodyNe)}</Markdown>
          <div className="mt-10 border-t border-slate-100 pt-6">
            <ShareButtons url={url} title={title} label={t("common.share")} copyLabel={t("common.copyLink")} copiedLabel={t("common.copied")} />
          </div>
          <Link href={href(locale, "/blog")} className="mt-8 inline-block font-semibold text-brand-deeper">
            {t("blog.back")}
          </Link>
        </div>
      </article>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "BlogPosting", headline: title, datePublished: post.publishedAt, image: post.imageUrl ? [post.imageUrl] : undefined, inLanguage: locale, mainEntityOfPage: url }} />
    </>
  );
}
