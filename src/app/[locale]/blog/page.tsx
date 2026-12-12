import Link from "next/link";
import { notFound } from "next/navigation";
import { formatDate, href, isLocale, pick } from "@/lib/i18n";
import { siteCtx } from "@/lib/site";
import { simpleMeta } from "@/lib/seo";
import { loadBlogPosts } from "@/lib/public-data";
import { PageHero } from "@/components/PageHero";
import { Photo } from "@/components/Photo";
import { Reveal } from "@/components/Reveal";

type P = { params: Promise<{ locale: string }> };
export const generateMetadata = simpleMeta("/blog", "blog.title", "blog.sub");

export default async function BlogPage({ params }: P) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const ctx = await siteCtx(locale);
  const { t } = ctx;
  const posts = await loadBlogPosts();
  return (
    <>
      <PageHero title={t("blog.title")} sub={t("blog.sub")} />
      <section className="section !pt-6">
        <div className="wrap">
          {posts.length === 0 ? (
            <p className="rounded-3xl bg-slate-50 p-10 text-center text-ink-soft">{t("blog.empty")}</p>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {posts.map((p, i) => (
                <Reveal key={p.id} delay={(i % 3) * 70}>
                  <Link href={href(locale, `/blog/${p.slug}`)} className="card group block overflow-hidden !p-0">
                    <div className="relative aspect-[16/10] bg-slate-200">
                      <Photo src={p.imageUrl} alt="" sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw" className="transition duration-500 group-hover:scale-105" />
                    </div>
                    <div className="p-6">
                      <p className="text-sm font-semibold text-brand-deeper">
                        {p.category} · {formatDate(locale, p.publishedAt)}
                      </p>
                      <h2 className="mt-2 text-xl">{pick(locale, p.titleEn, p.titleNe)}</h2>
                      <p className="mt-2 line-clamp-3 text-ink-soft">{pick(locale, p.excerptEn, p.excerptNe)}</p>
                    </div>
                  </Link>
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
