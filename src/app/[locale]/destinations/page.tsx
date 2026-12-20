import { notFound } from "next/navigation";
import Link from "next/link";
import { href, isLocale, pick } from "@/lib/i18n";
import { siteCtx } from "@/lib/site";
import { simpleMeta } from "@/lib/seo";
import { getDestinationsWithCounts } from "@/data/destinations";
import { PageHero } from "@/components/PageHero";
import { Photo } from "@/components/Photo";
import { Reveal } from "@/components/Reveal";
import { LazyNepalMap } from "@/components/DynamicHomeExtras";
import { Icon } from "@/components/Icon";

type P = { params: Promise<{ locale: string }> };
export const generateMetadata = simpleMeta("/destinations", "destinations.title", "destinations.sub");

export default async function DestinationsPage({ params }: P) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const ctx = await siteCtx(locale);
  const { t } = ctx;
  const isNe = locale === "ne";
  const destinations = getDestinationsWithCounts();

  return (
    <>
      <PageHero eyebrow={isNe ? "नेपालभरका ६ प्रमुख क्षेत्र" : "6 Featured Regions of Nepal"} title={t("destinations.title")} sub={t("destinations.sub")} />

      <section className="section !pt-8">
        <div className="wrap space-y-12">
          <LazyNepalMap locale={locale} />

          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {destinations.map((d, i) => {
              const name = pick(locale, d.nameEn, d.nameNe);
              return (
                <Reveal key={d.slug} delay={(i % 3) * 70} className="card group flex flex-col overflow-hidden !p-0">
                  <article id={d.slug} className="flex flex-1 scroll-mt-24 flex-col">
                    <div className="relative aspect-[16/10] overflow-hidden bg-mountain">
                      <Photo src={d.imageUrl} alt={name} sizes="(min-width:1024px) 33vw, (min-width:768px) 50vw, 100vw" className="transition-transform duration-500 ease-out group-hover:scale-105" />
                      <div className="absolute inset-0 bg-gradient-to-t from-mountain-deep/70 via-transparent to-black/15" />
                      <div className="absolute left-4 top-4">
                        <span className="inline-flex items-center gap-1 rounded-lg bg-black/55 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-white">
                          <Icon name="map" className="h-3 w-3 text-brand-light" />
                          {d.altitude}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-1 flex-col p-6">
                      <h2 className="text-2xl font-bold">{name}</h2>
                      <p className="mt-2 text-sm leading-relaxed text-ink-soft">{pick(locale, d.descEn, d.descNe)}</p>

                      <dl className="mt-4 grid grid-cols-2 gap-2 rounded-xl bg-cream p-3 text-xs dark:bg-slate-900">
                        <div>
                          <dt className="font-semibold text-ink-mute">{isNe ? "उत्तम मौसम" : "Best season"}</dt>
                          <dd className="mt-0.5 font-bold text-mountain dark:text-white">{pick(locale, d.bestSeasonEn, d.bestSeasonNe)}</dd>
                        </div>
                        <div>
                          <dt className="font-semibold text-ink-mute">{isNe ? "तापक्रम" : "Typical temp"}</dt>
                          <dd className="mt-0.5 font-bold text-mountain dark:text-white">{d.tempRange}</dd>
                        </div>
                      </dl>

                      <ul className="mt-4 flex-1 space-y-1.5 text-xs text-ink-soft">
                        {(isNe ? d.highlightsNe : d.highlightsEn).map((hl) => (
                          <li key={hl} className="flex items-start gap-2">
                            <Icon name="check" className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand" />
                            <span>{hl}</span>
                          </li>
                        ))}
                      </ul>

                      <div className="mt-5 flex items-center justify-between border-t border-stone-200 pt-4 dark:border-slate-800">
                        <Link href={href(locale, "/download")} className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-deeper hover:text-brand dark:text-orange-300">
                          {isNe ? "Connect एपमा हेर्नुहोस्" : "Explore in Connect app"}
                          <Icon name="arrow" className="h-4 w-4" />
                        </Link>
                        <Link href={href(locale, "/trips")} className="text-xs font-semibold text-ink-mute hover:text-mountain dark:hover:text-white">
                          {isNe ? "यात्रा योजना" : "Sample trips"}
                        </Link>
                      </div>
                    </div>
                  </article>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
