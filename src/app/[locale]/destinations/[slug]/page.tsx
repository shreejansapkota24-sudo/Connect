import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { DESTINATIONS, getDestinationBySlug } from "@/data/destinations";
import { TRIPS } from "@/data/trips";
import { href, isLocale, pick } from "@/lib/i18n";
import { siteCtx } from "@/lib/site";
import { pageMeta } from "@/lib/seo";
import { Photo } from "@/components/Photo";
import { Icon } from "@/components/Icon";
import { FaqAccordion } from "@/components/FaqAccordion";
import { JsonLd } from "@/components/JsonLd";
import { SmartDownloadButtons } from "@/components/SmartDownloadButtons";

type P = { params: Promise<{ locale: string; slug: string }> };

export function generateStaticParams() {
  return ["en", "ne"].flatMap((locale) => DESTINATIONS.map((d) => ({ locale, slug: d.slug })));
}

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isLocale(locale)) return {};
  const dest = getDestinationBySlug(slug);
  if (!dest) return {};
  const ctx = await siteCtx(locale);
  const name = pick(locale, dest.nameEn, dest.nameNe);
  const isNe = locale === "ne";

  return pageMeta(ctx, {
    path: `/destinations/${dest.slug}`,
    title: isNe ? `${name} | प्रमाणित स्थानीय गाइड` : `${name} Local Guides & Travel Guide`,
    description: pick(locale, dest.descEn, dest.descNe),
    image: dest.imageUrl || "/opengraph-image",
  });
}

export default async function DestinationDetailPage({ params }: P) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const dest = getDestinationBySlug(slug);
  if (!dest) notFound();

  const ctx = await siteCtx(locale);
  const isNe = locale === "ne";
  const name = pick(locale, dest.nameEn, dest.nameNe);
  const relatedTrips = TRIPS.filter((tr) => tr.destinationSlug === dest.slug);
  const otherDestinations = DESTINATIONS.filter((d) => d.slug !== dest.slug).slice(0, 3);
  const faqItems = dest.faqs.map((f, i) => ({
    id: `${dest.slug}-faq-${i}`,
    q: pick(locale, f.qEn, f.qNe),
    a: pick(locale, f.aEn, f.aNe),
  }));

  return (
    <>
      {/* Destination hero */}
      <section className="border-b border-stone-200 bg-cream dark:border-slate-800 dark:bg-[#0E182B]">
        <div className="wrap py-12 sm:py-16">
          <Link
            href={href(locale, "/destinations")}
            className="mb-5 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-deeper hover:text-brand dark:text-orange-300"
          >
            <Icon name="arrow" className="h-4 w-4 rotate-180" />
            {isNe ? "सबै गन्तव्यहरू" : "All destinations"}
          </Link>

          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <span className="eyebrow mb-4">
                <Icon name="map" className="h-3.5 w-3.5" />
                {dest.altitude}
              </span>
              <h1 className="h1">{isNe ? `${name} भ्रमण गाइड` : `Explore ${name} with a local guide`}</h1>
              <p className="lead mt-4">{pick(locale, dest.descEn, dest.descNe)}</p>

              <dl className="mt-7 grid grid-cols-2 gap-3 rounded-2xl border border-stone-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900 sm:gap-4">
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wide text-ink-mute">
                    {isNe ? "उत्तम मौसम" : "Best season"}
                  </dt>
                  <dd className="mt-1 text-sm font-bold text-mountain dark:text-white">
                    {pick(locale, dest.bestSeasonEn, dest.bestSeasonNe)}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wide text-ink-mute">
                    {isNe ? "तापक्रम दायरा" : "Typical temp"}
                  </dt>
                  <dd className="mt-1 text-sm font-bold text-mountain dark:text-white">{dest.tempRange}</dd>
                </div>
              </dl>

              <div className="mt-7">
                <SmartDownloadButtons
                  locale={locale}
                  app="user"
                  src={`dest-${dest.slug}`}
                  mode={ctx.mode}
                  launchSecondaryHref="/trips"
                  launchSecondaryLabel={isNe ? "नमुना यात्रा हेर्नुहोस्" : "View sample trips"}
                />
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-mountain">
                {dest.imageUrl ? (
                  <Photo
                    src={dest.imageUrl}
                    alt={name}
                    priority
                    sizes="(min-width:1024px) 50vw, 100vw"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center bg-gradient-to-br from-mountain to-mountain-deep p-8 text-center text-white">
                    <div>
                      <Icon name="compass" className="mx-auto h-12 w-12 text-brand-light" />
                      <p className="mt-3 text-xl font-bold">{name}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main editorial content */}
      <section className="section">
        <div className="wrap grid gap-10 lg:grid-cols-12">
          <div className="space-y-10 lg:col-span-8">
            <div>
              <h2 className="h2">{isNe ? `${name} को बारेमा` : `Why travel ${name} locally`}</h2>
              <p className="mt-4 text-base leading-relaxed text-ink-soft sm:text-lg">
                {pick(locale, dest.overviewEn, dest.overviewNe)}
              </p>
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
              <div className="rounded-2xl border border-stone-200 bg-white p-6 dark:border-slate-800 dark:bg-[#101C30]">
                <h3 className="text-lg font-bold">{isNe ? "प्रमुख आकर्षणहरू" : "Key highlights"}</h3>
                <ul className="mt-4 space-y-2.5 text-sm text-ink-soft">
                  {(isNe ? dest.highlightsNe : dest.highlightsEn).map((hl) => (
                    <li key={hl} className="flex items-start gap-2.5">
                      <Icon name="check" className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                      <span>{hl}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-2xl border border-stone-200 bg-white p-6 dark:border-slate-800 dark:bg-[#101C30]">
                <h3 className="text-lg font-bold">{isNe ? "लोकप्रिय यात्रा शैली" : "Popular trip styles"}</h3>
                <ul className="mt-4 space-y-2.5 text-sm text-ink-soft">
                  {(isNe ? dest.tripStylesNe : dest.tripStylesEn).map((style) => (
                    <li key={style} className="flex items-start gap-2.5">
                      <Icon name="compass" className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                      <span>{style}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="rounded-2xl border border-stone-200 bg-cream p-6 dark:border-slate-800 dark:bg-[#0E182B]">
              <h3 className="flex items-center gap-2 text-lg font-bold">
                <Icon name="doc" className="h-5 w-5 text-brand" />
                {isNe ? "अनुमति र व्यावहारिक सुझाव" : "Permits and practical notes"}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-ink-soft sm:text-base">
                {pick(locale, dest.permitsNoteEn, dest.permitsNoteNe)}
              </p>
            </div>

            {relatedTrips.length > 0 && (
              <div>
                <h2 className="h2">{isNe ? "सम्बन्धित नमुना यात्रा" : `Sample trips in ${name}`}</h2>
                <div className="mt-6 grid gap-5 sm:grid-cols-2">
                  {relatedTrips.map((tr) => (
                    <Link
                      key={tr.slug}
                      href={href(locale, "/trips")}
                      className="card group flex flex-col justify-between"
                    >
                      <div>
                        <span className="inline-block rounded-md bg-brand-soft px-2.5 py-1 text-xs font-semibold text-brand-deeper dark:bg-brand/15 dark:text-orange-300">
                          {tr.days} {isNe ? "दिन" : tr.days === 1 ? "day" : "days"}
                        </span>
                        <h3 className="mt-3 text-lg font-bold group-hover:text-brand-deeper dark:group-hover:text-orange-300">
                          {pick(locale, tr.titleEn, tr.titleNe)}
                        </h3>
                        <p className="mt-2 text-sm text-ink-soft">{pick(locale, tr.summaryEn, tr.summaryNe)}</p>
                      </div>
                      <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-brand-deeper dark:text-orange-300">
                        {isNe ? "विवरण हेर्नुहोस्" : "View itinerary"}
                        <Icon name="arrow" className="h-4 w-4" />
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            <div>
              <h2 className="h2 mb-6">{isNe ? `${name} सम्बन्धी प्रश्नहरू` : `Frequently asked questions about ${name}`}</h2>
              <FaqAccordion items={faqItems} defaultOpenId={faqItems[0]?.id} />
            </div>
          </div>

          {/* Sidebar */}
          <aside className="space-y-6 lg:col-span-4">
            <div className="rounded-2xl border border-stone-200 bg-white p-6 dark:border-slate-800 dark:bg-[#101C30]">
              <h3 className="text-lg font-bold">{isNe ? "स्थानीय गाइडको विशेषता" : "Local guide expertise"}</h3>
              <p className="mt-3 text-sm leading-relaxed text-ink-soft">
                {pick(locale, dest.guideFocusEn, dest.guideFocusNe)}
              </p>

              <div className="mt-5 border-t border-stone-100 pt-4 dark:border-slate-800">
                <p className="text-xs font-bold uppercase tracking-wider text-ink-mute">
                  {isNe ? "बोलिने भाषाहरू" : "Common languages"}
                </p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {(isNe ? dest.languagesNe : dest.languagesEn).map((lang) => (
                    <span
                      key={lang}
                      className="rounded-lg bg-stone-100 px-2.5 py-1 text-xs font-semibold text-stone-700 dark:bg-slate-800 dark:text-slate-200"
                    >
                      {lang}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-6 flex items-start gap-2.5 rounded-xl bg-brand-soft p-3.5 text-xs text-mountain dark:bg-brand/15 dark:text-slate-200">
                <Icon name="shield" className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                <span>
                  {isNe
                    ? "Connect मा सूचीकृत हुनुअघि हरेक स्थानीय गाइडको परिचयपत्र र इजाजतपत्र हाम्रो टोलीले प्रत्यक्ष जाँच गर्छ।"
                    : "Every guide listed on Connect completes manual ID and licence verification before accepting trips."}
                </span>
              </div>
            </div>

            <div className="rounded-2xl bg-mountain p-6 text-white">
              <h3 className="text-lg font-bold !text-white">
                {isNe ? `${name} मा गाइड हुनुहुन्छ?` : `Are you a local guide in ${name}?`}
              </h3>
              <p className="mt-2 text-sm text-slate-200">
                {isNe
                  ? "Connect Guide मा पूर्व-दर्ता गर्नुहोस् र प्रमाणीकरण खुल्नासाथ यात्रुसँग सिधै जोडिनुहोस्।"
                  : "Pre-register for Connect Guide and reach travellers planning trips to this region."}
              </p>
              <Link href={`${href(locale, "/guides")}#become-a-guide`} className="btn btn-white mt-5 w-full text-sm">
                {isNe ? "गाइड पूर्व-दर्ता" : "Pre-register as a guide"}
                <Icon name="arrow" className="h-4 w-4" />
              </Link>
            </div>
          </aside>
        </div>
      </section>

      {/* Explore more destinations */}
      <section className="section border-t border-stone-200 bg-cream dark:border-slate-800 dark:bg-[#0E182B]">
        <div className="wrap">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <h2 className="h2">{isNe ? "अन्य लोकप्रिय गन्तव्य" : "Explore more regions"}</h2>
            <Link href={href(locale, "/destinations")} className="btn btn-outline text-sm">
              {isNe ? "सबै हेर्नुहोस्" : "View all"}
            </Link>
          </div>
          <div className="grid gap-6 sm:grid-cols-3">
            {otherDestinations.map((d) => (
              <Link key={d.slug} href={href(locale, `/destinations/${d.slug}`)} className="card group flex flex-col">
                <span className="text-xs font-semibold uppercase tracking-wide text-brand-deeper dark:text-orange-300">
                  {d.altitude}
                </span>
                <h3 className="mt-2 text-xl font-bold group-hover:text-brand-deeper dark:group-hover:text-orange-300">
                  {pick(locale, d.nameEn, d.nameNe)}
                </h3>
                <p className="mt-2 flex-1 text-sm text-ink-soft">{pick(locale, d.descEn, d.descNe)}</p>
                <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-mountain dark:text-white">
                  {isNe ? "गन्तव्य हेर्नुहोस्" : "Read guide"}
                  <Icon name="arrow" className="h-4 w-4" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faqItems.map((i) => ({
            "@type": "Question",
            name: i.q,
            acceptedAnswer: { "@type": "Answer", text: i.a },
          })),
        }}
      />
    </>
  );
}
