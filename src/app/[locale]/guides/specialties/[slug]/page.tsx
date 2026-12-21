import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { GUIDE_SPECIALTIES, getSpecialtyBySlug } from "@/data/guide-specialties";
import { DESTINATIONS } from "@/data/destinations";
import { href, isLocale, pick } from "@/lib/i18n";
import { siteCtx } from "@/lib/site";
import { pageMeta } from "@/lib/seo";
import { Icon, IconBubble } from "@/components/Icon";
import { FaqAccordion } from "@/components/FaqAccordion";
import { JsonLd } from "@/components/JsonLd";
import { SmartDownloadButtons } from "@/components/SmartDownloadButtons";

type P = { params: Promise<{ locale: string; slug: string }> };

export function generateStaticParams() {
  return ["en", "ne"].flatMap((locale) => GUIDE_SPECIALTIES.map((s) => ({ locale, slug: s.slug })));
}

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isLocale(locale)) return {};
  const sp = getSpecialtyBySlug(slug);
  if (!sp) return {};
  const ctx = await siteCtx(locale);
  const title = pick(locale, sp.titleEn, sp.titleNe);
  return pageMeta(ctx, {
    path: `/guides/specialties/${sp.slug}`,
    title: locale === "ne" ? `${title} | Connect Nepal` : `${title} in Nepal`,
    description: pick(locale, sp.taglineEn, sp.taglineNe),
  });
}

export default async function GuideSpecialtyPage({ params }: P) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const sp = getSpecialtyBySlug(slug);
  if (!sp) notFound();

  const ctx = await siteCtx(locale);
  const isNe = locale === "ne";
  const topDests = DESTINATIONS.filter((d) => sp.topDestinations.includes(d.slug));
  const others = GUIDE_SPECIALTIES.filter((s) => s.slug !== sp.slug);
  const faqItems = sp.faqs.map((f, i) => ({
    id: `${sp.slug}-faq-${i}`,
    q: pick(locale, f.qEn, f.qNe),
    a: pick(locale, f.aEn, f.aNe),
  }));

  return (
    <>
      <section className="border-b border-stone-200 bg-cream dark:border-slate-800 dark:bg-[#0E182B]">
        <div className="wrap py-12 sm:py-16">
          <Link
            href={href(locale, "/guides")}
            className="mb-5 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-deeper hover:text-brand dark:text-orange-300"
          >
            <Icon name="arrow" className="h-4 w-4 rotate-180" />
            {isNe ? "गाइड पृष्ठ" : "All guides & onboarding"}
          </Link>

          <div className="max-w-3xl">
            <div className="mb-4 flex items-center gap-3">
              <IconBubble name={sp.icon} className="!h-11 !w-11" />
              <span className="eyebrow">{pick(locale, sp.typicalDaysEn, sp.typicalDaysNe)}</span>
            </div>
            <h1 className="h1">{pick(locale, sp.titleEn, sp.titleNe)}</h1>
            <p className="lead mt-4">{pick(locale, sp.taglineEn, sp.taglineNe)}</p>

            <div className="mt-8">
              <SmartDownloadButtons
                locale={locale}
                app="user"
                src={`specialty-${sp.slug}`}
                mode={ctx.mode}
                launchSecondaryHref="/trip-planner"
                launchSecondaryLabel={isNe ? "AI यात्रा योजना बनाउनुहोस्" : "Try AI Trip Planner"}
              />
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap grid gap-10 lg:grid-cols-12">
          <div className="space-y-10 lg:col-span-8">
            <div>
              <h2 className="h2">{isNe ? "यो विशेषज्ञता किन उपयोगी छ" : "Why book this guide specialty"}</h2>
              <p className="mt-4 text-base leading-relaxed text-ink-soft sm:text-lg">
                {pick(locale, sp.overviewEn, sp.overviewNe)}
              </p>
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
              <div className="rounded-2xl border border-stone-200 bg-white p-6 dark:border-slate-800 dark:bg-[#101C30]">
                <h3 className="text-lg font-bold">{isNe ? "उपयुक्त यात्रा प्रकार" : "Best suited for"}</h3>
                <ul className="mt-4 space-y-2.5 text-sm text-ink-soft">
                  {(isNe ? sp.idealForNe : sp.idealForEn).map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <Icon name="check" className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-2xl border border-stone-200 bg-white p-6 dark:border-slate-800 dark:bg-[#101C30]">
                <h3 className="text-lg font-bold">{isNe ? "हाम्रो प्रमाणीकरण जाँच" : "Manual verification checks"}</h3>
                <ul className="mt-4 space-y-2.5 text-sm text-ink-soft">
                  {(isNe ? sp.verificationNe : sp.verificationEn).map((v) => (
                    <li key={v} className="flex items-start gap-2.5">
                      <Icon name="shield" className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                      <span>{v}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {topDests.length > 0 && (
              <div>
                <h2 className="h2 mb-5">{isNe ? "प्रमुख गन्तव्य क्षेत्र" : "Top regions for this specialty"}</h2>
                <div className="grid gap-4 sm:grid-cols-3">
                  {topDests.map((d) => (
                    <Link key={d.slug} href={href(locale, `/destinations/${d.slug}`)} className="card group flex flex-col">
                      <span className="text-xs font-semibold uppercase tracking-wide text-brand-deeper dark:text-orange-300">
                        {d.altitude}
                      </span>
                      <h3 className="mt-1.5 text-lg font-bold group-hover:text-brand-deeper dark:group-hover:text-orange-300">
                        {pick(locale, d.nameEn, d.nameNe)}
                      </h3>
                      <p className="mt-1.5 flex-1 text-xs leading-relaxed text-ink-soft">{pick(locale, d.descEn, d.descNe)}</p>
                      <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-mountain dark:text-white">
                        {isNe ? "गन्तव्य गाइड" : "Destination guide"}
                        <Icon name="arrow" className="h-3.5 w-3.5" />
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            <div>
              <h2 className="h2 mb-5">{isNe ? "सम्बन्धी प्रश्नहरू" : "Common questions"}</h2>
              <FaqAccordion items={faqItems} defaultOpenId={faqItems[0]?.id} />
            </div>
          </div>

          <aside className="space-y-6 lg:col-span-4">
            <div className="rounded-2xl border border-stone-200 bg-white p-6 dark:border-slate-800 dark:bg-[#101C30]">
              <h3 className="text-lg font-bold">{isNe ? "बोलिने प्रमुख भाषाहरू" : "Common languages"}</h3>
              <div className="mt-3 flex flex-wrap gap-2">
                {(isNe ? sp.languagesNe : sp.languagesEn).map((lang) => (
                  <span
                    key={lang}
                    className="rounded-lg bg-stone-100 px-2.5 py-1 text-xs font-semibold text-stone-700 dark:bg-slate-800 dark:text-slate-200"
                  >
                    {lang}
                  </span>
                ))}
              </div>
              <p className="mt-5 text-xs font-bold uppercase tracking-wider text-ink-mute">
                {isNe ? "औसत यात्रा अवधि" : "Typical duration"}
              </p>
              <p className="mt-1 text-sm font-semibold text-mountain dark:text-white">
                {pick(locale, sp.typicalDaysEn, sp.typicalDaysNe)}
              </p>
            </div>

            <div className="rounded-2xl bg-mountain p-6 text-white">
              <h3 className="text-lg font-bold !text-white">
                {isNe ? "यात्रा योजना सुरु गर्नुहोस्" : "Plan your route with Connect AI"}
              </h3>
              <p className="mt-2 text-sm text-slate-200">
                {isNe
                  ? "गन्तव्य, दिन र भाषा छान्नुहोस् र तुरुन्त दिन-प्रतिदिनको मस्यौदा यात्रा तालिका पाउनुहोस्।"
                  : "Pick your destination, days, and pace to generate a draft itinerary matched to this guide type."}
              </p>
              <Link href={href(locale, "/trip-planner")} className="btn btn-white mt-5 w-full text-sm">
                {isNe ? "AI ट्रिप प्लानर खोल्नुहोस्" : "Open AI Trip Planner"}
                <Icon name="arrow" className="h-4 w-4" />
              </Link>
            </div>

            <div className="rounded-2xl border border-stone-200 bg-white p-6 dark:border-slate-800 dark:bg-[#101C30]">
              <h3 className="text-sm font-bold uppercase tracking-wider text-ink-mute">
                {isNe ? "अन्य विशेषज्ञताहरू" : "Other guide specialties"}
              </h3>
              <ul className="mt-3 space-y-2">
                {others.map((o) => (
                  <li key={o.slug}>
                    <Link
                      href={href(locale, `/guides/specialties/${o.slug}`)}
                      className="flex items-center justify-between rounded-lg py-1.5 text-sm font-medium text-mountain hover:text-brand-deeper dark:text-slate-200 dark:hover:text-orange-300"
                    >
                      <span>{pick(locale, o.shortEn, o.shortNe)}</span>
                      <Icon name="chevronRight" className="h-4 w-4 text-stone-400" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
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
