import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getGuideBySlug } from "@/data/guides";
import { TRIPS } from "@/data/trips";
import { href, isLocale, pick } from "@/lib/i18n";
import { siteCtx } from "@/lib/site";
import { pageMeta } from "@/lib/seo";
import { DownloadButtons } from "@/components/DownloadButtons";
import { CurrencySwitcher, PriceRange } from "@/components/PreferencesProvider";
import { Icon } from "@/components/Icon";
import { JsonLd } from "@/components/JsonLd";

type P = { params: Promise<{ locale: string; slug: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isLocale(locale)) return {};
  const g = getGuideBySlug(slug);
  if (!g) return {};
  const ctx = await siteCtx(locale);
  return pageMeta(ctx, {
    path: `/guides/${slug}`,
    title: `${g.name} – ${pick(locale, g.regionLabelEn, g.regionLabelNe)}`,
    description: pick(locale, g.bioEn, g.bioNe),
    image: g.photoUrl,
  });
}

export default async function GuideProfilePage({ params }: P) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const guide = getGuideBySlug(slug);
  if (!guide) notFound();

  const ctx = await siteCtx(locale);
  const { t, mode } = ctx;
  const isNe = locale === "ne";
  const trips = TRIPS.filter((tr) => guide.sampleTrips.includes(tr.slug));

  return (
    <>
      <section className="relative overflow-hidden border-b border-stone-100 bg-gradient-to-b from-cream to-white dark:border-slate-800 dark:from-[#0E182B] dark:to-[#0B1322]">
        <div className="wrap py-10 sm:py-14">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <Link href={href(locale, "/guides")} className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-deeper hover:underline">
              ← {isNe ? "सबै गाइड" : "All guides"}
            </Link>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-bold text-amber-900 dark:border-amber-900 dark:bg-amber-950/60 dark:text-amber-200">
              <Icon name="info" className="h-3.5 w-3.5" />
              {isNe ? "पूर्वावलोकन प्रोफाइल (डेमो)" : "Preview profile (demo data)"}
            </span>
          </div>

          <div className="grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <div className="flex flex-wrap items-center gap-5">
                <span
                  className="inline-flex h-20 w-20 shrink-0 items-center justify-center rounded-3xl text-2xl font-extrabold text-white shadow-card"
                  style={{ background: guide.avatarBg }}
                >
                  {guide.initials}
                </span>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h1 className="text-3xl font-extrabold sm:text-4xl">{guide.name}</h1>
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                      <Icon name="verified" className="h-3.5 w-3.5" />
                      {isNe ? "प्रमाणित" : "Verified"}
                    </span>
                  </div>
                  <p className="mt-1 text-base font-medium text-ink-soft">
                    {pick(locale, guide.regionLabelEn, guide.regionLabelNe)} · {guide.experienceYears} {isNe ? "वर्ष अनुभव" : "years experience"}
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-4 text-sm">
                    <span className="inline-flex items-center gap-1 font-bold">
                      <Icon name="star" className="h-4 w-4 fill-brand text-brand" />
                      {guide.rating.toFixed(1)} ({guide.reviewCount})
                    </span>
                    <span className="text-ink-mute">{guide.languages.join(" · ")}</span>
                  </div>
                </div>
              </div>

              <p className="mt-6 text-base leading-relaxed text-ink-soft sm:text-lg">{pick(locale, guide.bioEn, guide.bioNe)}</p>

              {/* Verification badges */}
              <div className="mt-6 flex flex-wrap gap-2">
                {(isNe ? guide.badgesNe : guide.badgesEn).map((b) => (
                  <span key={b} className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 bg-white px-3.5 py-1.5 text-xs font-bold text-mountain dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
                    <Icon name="shield" className="h-3.5 w-3.5 text-brand" />
                    {b}
                  </span>
                ))}
              </div>
            </div>

            {/* Right booking/app CTA card */}
            <aside className="lg:col-span-4">
              <div className="card !p-6 hover:!translate-y-0">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-bold uppercase tracking-wider text-ink-mute">{isNe ? "दैनिक दर (मोलमोलाइ योग्य)" : "Daily rate (negotiable)"}</p>
                  <CurrencySwitcher compact />
                </div>
                <p className="mt-2 font-display text-2xl font-extrabold text-brand-deeper">
                  <PriceRange minNpr={guide.priceMinNpr} maxNpr={guide.priceMaxNpr} />
                  <span className="text-sm font-normal text-ink-mute"> / {isNe ? "दिन" : "day"}</span>
                </p>
                <p className="mt-3 text-xs leading-relaxed text-ink-soft">
                  {isNe
                    ? "Connect User एपमा सिधै च्याट गर्नुहोस्, मार्ग योजना बनाउनुहोस् र सुरक्षित बुकिङ गर्नुहोस्।"
                    : "Chat directly inside Connect User to agree your itinerary and final price securely."}
                </p>
                <div className="mt-5">
                  <DownloadButtons t={t} locale={locale} mode={mode} src={`guide-profile-${guide.slug}`} size="md" />
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>

      <section className="section !pt-10">
        <div className="wrap grid gap-10 lg:grid-cols-12">
          <div className="space-y-8 lg:col-span-7">
            <div>
              <h2 className="text-2xl font-extrabold">{isNe ? "विशेषज्ञता" : "Specialities"}</h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {(isNe ? guide.specialitiesNe : guide.specialities).map((s) => (
                  <span key={s} className="rounded-full bg-cream px-4 py-2 text-sm font-semibold text-mountain dark:bg-slate-900 dark:text-slate-200">
                    {s}
                  </span>
                ))}
              </div>
            </div>

            {trips.length > 0 && (
              <div>
                <h2 className="text-2xl font-extrabold">{isNe ? "नमुना यात्राहरू" : "Sample trips guided"}</h2>
                <div className="mt-4 space-y-4">
                  {trips.map((tr) => (
                    <Link key={tr.slug} href={href(locale, "/trips")} className="card block !p-5">
                      <p className="text-xs font-bold uppercase tracking-wider text-brand-deeper">
                        {tr.days} {isNe ? "दिन" : "days"} · {isNe ? tr.difficultyNe : tr.difficulty} · {tr.maxAltitude}
                      </p>
                      <h3 className="mt-1 text-lg font-extrabold">{pick(locale, tr.titleEn, tr.titleNe)}</h3>
                      <p className="mt-1 text-sm text-ink-soft">{pick(locale, tr.summaryEn, tr.summaryNe)}</p>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="lg:col-span-5">
            <h2 className="text-2xl font-extrabold">{isNe ? "समीक्षाहरू (नमुना)" : "Reviews (Preview)"}</h2>
            {guide.reviews.length === 0 ? (
              <p className="mt-4 rounded-2xl border border-stone-200 bg-cream p-5 text-sm text-ink-soft dark:border-slate-800 dark:bg-slate-900">
                {isNe ? "एप लन्चपछि प्रमाणित यात्रुहरूका समीक्षा यहाँ देखिनेछन्।" : "Verified traveller reviews will appear here after launch."}
              </p>
            ) : (
              <div className="mt-4 space-y-4">
                {guide.reviews.map((r) => (
                  <article key={r.id} className="card !p-5 hover:!translate-y-0">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold">{r.author} · {r.country}</span>
                      <span className="text-brand">{"★".repeat(r.rating)}</span>
                    </div>
                    <p className="mt-2.5 text-sm leading-relaxed text-ink-soft">{pick(locale, r.textEn, r.textNe)}</p>
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Person",
          name: guide.name,
          jobTitle: "Local Tour Guide",
          knowsLanguage: guide.languages,
          description: guide.bioEn,
        }}
      />
    </>
  );
}
