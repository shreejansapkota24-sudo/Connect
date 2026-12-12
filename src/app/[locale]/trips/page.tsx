import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { TRIPS } from "@/data/trips";
import { href, isLocale, pick } from "@/lib/i18n";
import { siteCtx } from "@/lib/site";
import { pageMeta } from "@/lib/seo";
import { PageHero } from "@/components/PageHero";
import { Photo } from "@/components/Photo";
import { CurrencySwitcher, PriceRange } from "@/components/PreferencesProvider";
import { LazyTripCostEstimator, LazyTripQuiz } from "@/components/DynamicHomeExtras";
import { Icon } from "@/components/Icon";

type P = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const ctx = await siteCtx(locale);
  return pageMeta(ctx, {
    path: "/trips",
    title: locale === "ne" ? "नेपालका नमुना यात्राहरू" : "Sample Nepal Trips & Itineraries",
    description:
      locale === "ne"
        ? "सगरमाथा आधार शिविर, अन्नपूर्ण, काठमाडौँ सम्पदा, चितवन सफारी र पोखरा यात्रा — दिन, मौसम, अनुमति र खर्च अनुमानसहित।"
        : "Everest Base Camp, Annapurna Base Camp, Kathmandu heritage, Chitwan safari & Pokhara hikes with days, season, permits and cost estimates.",
  });
}

export default async function TripsPage({ params }: P) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const isNe = locale === "ne";

  return (
    <>
      <PageHero
        eyebrow={isNe ? "नमुना यात्रा तालिका" : "Sample Itineraries"}
        title={isNe ? "नेपालका लोकप्रिय यात्राहरू" : "Explore sample trips across Nepal"}
        sub={
          isNe
            ? "प्रत्येक यात्रा तपाईंको स्थानीय गाइडसँग Connect एपमा अनुकूलन गर्न र उचित मूल्यमा सहमति गर्न सकिन्छ।"
            : "Every itinerary can be customised directly with a verified local guide inside Connect — with transparent permit info and budget estimates."
        }
      >
        <div className="flex flex-wrap items-center gap-4">
          <CurrencySwitcher />
          <Link href={href(locale, "/guides")} className="btn btn-outline !py-2.5 text-sm">
            {isNe ? "गाइड निर्देशिका हेर्नुहोस्" : "Browse verified guides"}
          </Link>
        </div>
      </PageHero>

      <section className="section !pt-10">
        <div className="wrap space-y-8">
          <div className="grid gap-8 lg:grid-cols-2">
            {TRIPS.map((tr, i) => (
              <article key={tr.slug} className="card flex flex-col overflow-hidden !p-0">
                <div className="relative aspect-[16/9] bg-mountain">
                  <Photo src={tr.imageUrl} alt={pick(locale, tr.titleEn, tr.titleNe)} priority={i === 0} sizes="(min-width:1024px) 50vw, 100vw" />
                  <div className="absolute inset-0 bg-gradient-to-t from-mountain-deep/85 via-transparent to-black/20" />
                  <div className="absolute inset-x-4 top-4 flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-full bg-white/95 px-3 py-1 text-xs font-extrabold text-mountain">
                      {tr.days} {isNe ? "दिन" : tr.days === 1 ? "day" : "days"} · {isNe ? tr.difficultyNe : tr.difficulty}
                    </span>
                    <span className="rounded-full bg-black/50 px-3 py-1 text-xs font-semibold text-white backdrop-blur">
                      {tr.maxAltitude}
                    </span>
                  </div>
                  <div className="absolute inset-x-4 bottom-4 text-white">
                    <h2 className="text-2xl font-extrabold !text-white">{pick(locale, tr.titleEn, tr.titleNe)}</h2>
                  </div>
                </div>

                <div className="flex flex-1 flex-col p-6">
                  <p className="text-sm leading-relaxed text-ink-soft sm:text-base">{pick(locale, tr.summaryEn, tr.summaryNe)}</p>

                  <dl className="mt-5 grid grid-cols-2 gap-3 rounded-2xl bg-cream p-4 text-xs dark:bg-slate-900">
                    <div>
                      <dt className="font-semibold text-ink-mute">{isNe ? "उत्तम सिजन" : "Best season"}</dt>
                      <dd className="mt-0.5 font-bold text-mountain dark:text-white">{pick(locale, tr.bestSeasonEn, tr.bestSeasonNe)}</dd>
                    </div>
                    <div>
                      <dt className="font-semibold text-ink-mute">{isNe ? "अनुमानित बजेट" : "Estimated range"}</dt>
                      <dd className="mt-0.5 font-extrabold text-brand-deeper">
                        <PriceRange minNpr={tr.priceMinNpr} maxNpr={tr.priceMaxNpr} />
                      </dd>
                    </div>
                  </dl>

                  <div className="mt-4">
                    <p className="text-xs font-bold uppercase tracking-wider text-ink-mute">{isNe ? "मुख्य आकर्षण" : "Highlights"}</p>
                    <ul className="mt-2 space-y-1.5 text-sm">
                      {(isNe ? tr.highlightsNe : tr.highlightsEn).map((hl) => (
                        <li key={hl} className="flex items-start gap-2">
                          <Icon name="check" className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                          <span>{hl}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-4 rounded-2xl border border-stone-200/80 p-3.5 text-xs dark:border-slate-700">
                    <p className="font-bold text-mountain dark:text-white">{isNe ? "आवश्यक अनुमति (Permits)" : "Required permits"}</p>
                    <p className="mt-1 text-ink-soft">{(isNe ? tr.permitsNe : tr.permitsEn).join(" · ")}</p>
                  </div>

                  <div className="mt-5 flex flex-wrap gap-2.5 pt-1">
                    <Link href={href(locale, "/download")} className="btn btn-primary !px-5 !py-2.5 text-sm">
                      {isNe ? "Connect एपमा बुक गर्नुहोस्" : "Book in the Connect app"}
                    </Link>
                    <Link href={`${href(locale, "/guides")}?destination=${tr.destinationSlug}#directory`} className="btn btn-outline !px-5 !py-2.5 text-sm">
                      {isNe ? "गाइड प्रोफाइल हेर्नुहोस्" : "Preview guides"}
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <div id="estimator" className="space-y-8 pt-4">
            <LazyTripCostEstimator locale={locale} />
            <LazyTripQuiz locale={locale} />
          </div>
        </div>
      </section>
    </>
  );
}
