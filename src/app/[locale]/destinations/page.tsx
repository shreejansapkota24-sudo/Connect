import { notFound } from "next/navigation";
import Link from "next/link";
import { digits, href, isLocale, pick } from "@/lib/i18n";
import { siteCtx } from "@/lib/site";
import { simpleMeta } from "@/lib/seo";
import { loadPublic } from "@/lib/public-data";
import { PageHero } from "@/components/PageHero";
import { Photo } from "@/components/Photo";
import { Reveal } from "@/components/Reveal";
import { Icon } from "@/components/Icon";

type P = { params: Promise<{ locale: string }> };
export const generateMetadata = simpleMeta("/destinations", "destinations.title", "destinations.sub");

export default async function DestinationsPage({ params }: P) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const [ctx, data] = await Promise.all([siteCtx(locale), loadPublic()]);
  const { t } = ctx;
  return (
    <>
      <PageHero eyebrow={locale === "ne" ? "नेपालभरका क्षेत्र" : "Regions of Nepal"} title={t("destinations.title")} sub={t("destinations.sub")} />
      <section className="section !pt-10">
        <div className="wrap grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {data.destinations.map((d, i) => {
            const name = pick(locale, d.nameEn, d.nameNe);
            return (
              <Reveal key={d.id} delay={(i % 3) * 75} className="group flex flex-col overflow-hidden rounded-4xl border border-stone-200/80 bg-white shadow-card transition-all duration-300 hover:-translate-y-1.5 hover:shadow-lift">
                <article id={d.slug} className="flex flex-1 scroll-mt-28 flex-col">
                  <div className="relative aspect-[16/11] overflow-hidden bg-stone-900">
                    <Photo src={d.imageUrl} alt={name} sizes="(min-width:1024px) 33vw, (min-width:768px) 50vw, 100vw" className="transition-transform duration-700 ease-out group-hover:scale-110" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/15" />
                    <div className="absolute inset-x-4 top-4 flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1 rounded-full border border-white/25 bg-black/35 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white backdrop-blur-md">
                        <Icon name="map" className="h-3 w-3 text-brand-light" />
                        {locale === "ne" ? "नेपाल" : "Nepal"}
                      </span>
                      {d.guidesCount > 0 && (
                        <span className="rounded-full bg-white/95 px-3 py-1 text-xs font-bold text-stone-900 shadow-sm backdrop-blur">
                          {digits(locale, d.guidesCount)} {t("home.dest.guides")}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-1 flex-col p-6">
                    <h2 className="text-2xl font-extrabold">{name}</h2>
                    <p className="mt-2.5 flex-1 text-sm leading-relaxed text-ink-soft sm:text-base">{pick(locale, d.descEn, d.descNe)}</p>
                    <div className="mt-5 border-t border-stone-100 pt-4">
                      <Link href={href(locale, "/download")} className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-deeper transition group-hover:translate-x-0.5 hover:text-brand">
                        {locale === "ne" ? "एपमा गाइड खोज्नुहोस्" : "Find guides in the app"}
                        <Icon name="arrow" className="h-4 w-4" />
                      </Link>
                    </div>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>
        <div className="mt-14 text-center">
          <Link href={href(locale, "/download")} className="btn btn-primary">
            {t("common.nav.cta")}
          </Link>
        </div>
      </section>
    </>
  );
}
