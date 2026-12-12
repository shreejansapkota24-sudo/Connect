import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale, pick } from "@/lib/i18n";
import { siteCtx } from "@/lib/site";
import { simpleMeta } from "@/lib/seo";
import { loadPublic } from "@/lib/public-data";
import type { ContentKey } from "@/lib/content-defaults";
import { SectionHead } from "@/components/PageHero";
import { DownloadButtons } from "@/components/DownloadButtons";
import { GuidePreregForm } from "@/components/forms";
import { GuideDirectory } from "@/components/GuideDirectory";
import { FaqList } from "@/components/home";
import { Icon, IconBubble } from "@/components/Icon";
import { Reveal } from "@/components/Reveal";
import { Photo } from "@/components/Photo";

type P = { params: Promise<{ locale: string }>; searchParams: Promise<{ destination?: string }> };
export const generateMetadata = simpleMeta("/guides", "guides.title", "guides.sub");
const k = (s: string) => s as ContentKey;

export default async function GuidesPage({ params, searchParams }: P) {
  const { locale } = await params;
  const { destination = "" } = await searchParams;
  if (!isLocale(locale)) notFound();
  const [ctx, data] = await Promise.all([siteCtx(locale), loadPublic()]);
  const { t, mode } = ctx;
  const isNe = locale === "ne";
  const guideFaqs = data.faqs.find((c) => c.slug === "guides")?.faqs ?? [];
  const icons = ["tag", "users", "chat", "lock"];

  return (
    <>
      {/* Top hero switching easily between browsing guides and applying as a guide */}
      <section className="relative overflow-hidden border-b border-stone-100 bg-gradient-to-b from-cream to-white dark:border-slate-800 dark:from-[#0E182B] dark:to-[#0B1322]">
        <div className="wrap py-12 sm:py-16">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-2xl">
              <span className="eyebrow mb-4">{isNe ? "प्रमाणित स्थानीय गाइड निर्देशिका" : "Verified Local Guides"}</span>
              <h1 className="h1">{isNe ? "नेपालभरका स्थानीय गाइड खोज्नुहोस् वा गाइड बन्नुहोस्" : "Explore local guides or join as a Connect guide"}</h1>
              <p className="lead mt-4">
                {isNe
                  ? "गन्तव्य, भाषा, विशेषज्ञता र दैनिक दरअनुसार पूर्वावलोकन गाइड प्रोफाइल हेर्नुहोस्, वा तल गएर गाइड आवेदन दिनुहोस्।"
                  : "Filter preview guide profiles by destination, language, speciality and daily rate — or scroll down to become a verified Connect guide."}
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <a href="#directory" className="btn btn-primary">
                {isNe ? "गाइड निर्देशिका" : "Browse Guides"}
              </a>
              <a href="#become-a-guide" className="btn btn-outline">
                {isNe ? "गाइड बन्नुहोस्" : "Become a Guide"}
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Web Guide Directory */}
      <section className="section !pt-10">
        <div className="wrap">
          <GuideDirectory locale={locale} initialDestination={destination} />
        </div>
      </section>

      {/* Become a Guide full section (preserved) */}
      <section id="become-a-guide" className="scroll-mt-20 border-t border-stone-200/80 bg-gradient-to-b from-brand-soft/60 to-white dark:border-slate-800 dark:from-[#0E182B] dark:to-[#0B1322]">
        <div className="wrap grid items-center gap-10 py-14 sm:py-20 lg:grid-cols-2">
          <div>
            <span className="eyebrow mb-4">{t("common.nav.guides")}</span>
            <h2 className="h1">{t("guides.title")}</h2>
            <p className="lead mt-5 max-w-xl">{t("guides.sub")}</p>
            <div className="mt-8">
              <DownloadButtons t={t} locale={locale} mode={mode} app="guide" src="guides-hero" showBetaNote />
            </div>
          </div>
          <div className="relative aspect-[4/3] overflow-hidden rounded-4xl shadow-lift">
            <Photo src={t("home.guide.image")} alt="" />
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <SectionHead title={t("guides.benefits")} />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {icons.map((ic, i) => (
              <Reveal key={ic} delay={i * 50} className="card">
                <IconBubble name={ic} />
                <h3 className="mt-4 text-lg font-bold">{t(k(`guides.b.${i + 1}.title`))}</h3>
                <p className="mt-2 text-ink-soft">{t(k(`guides.b.${i + 1}.text`))}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section bg-cream/80 dark:bg-[#0E182B]">
        <div className="wrap grid gap-8 lg:grid-cols-2">
          <div className="card !p-8 hover:!translate-y-0">
            <h2 className="text-2xl">{t("guides.earn.title")}</h2>
            <p className="mt-3 text-ink-soft">{t("guides.earn.text")}</p>
          </div>
          <div className="card !p-8 hover:!translate-y-0">
            <h2 className="text-2xl">{t("guides.req.title")}</h2>
            <ul className="mt-4 space-y-3">
              {[1, 2, 3, 4].map((n) => (
                <li key={n} className="flex gap-3">
                  <Icon name="check" className="mt-0.5 h-5 w-5 shrink-0 text-brand" strokeWidth={2.5} />
                  {t(k(`guides.req.${n}`))}
                </li>
              ))}
            </ul>
            <p className="mt-5 rounded-2xl bg-brand-soft p-4 text-sm font-semibold text-brand-deeper dark:bg-brand/15 dark:text-orange-200">{t("guides.req.note")}</p>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <SectionHead title={t("guides.steps.title")} />
          <ol className="grid gap-4 md:grid-cols-5">
            {[1, 2, 3, 4, 5].map((n) => (
              <li key={n} className="card text-center">
                <span className="mx-auto inline-flex h-11 w-11 items-center justify-center rounded-full bg-brand text-lg font-extrabold text-white">{n}</span>
                <p className="mt-3 font-bold">{t(k(`guides.step.${n}`))}</p>
              </li>
            ))}
          </ol>
          <div className="mt-10 flex justify-center">
            <DownloadButtons t={t} locale={locale} mode={mode} app="guide" src="guides-steps" align="center" />
          </div>
        </div>
      </section>

      <section className="section bg-brand-soft/60 dark:bg-[#0E182B]" id="pre-register">
        <div className="wrap max-w-3xl">
          <SectionHead title={t("guides.prereg.title")} sub={t("guides.prereg.sub")} />
          <div className="card !p-8 hover:!translate-y-0">
            <GuidePreregForm t={t} />
          </div>
        </div>
      </section>

      {guideFaqs.length > 0 && (
        <section className="section">
          <div className="wrap max-w-3xl">
            <SectionHead title={t("guides.faq")} />
            <FaqList ctx={ctx} items={guideFaqs.map((f) => ({ id: f.id, q: pick(locale, f.questionEn, f.questionNe), a: pick(locale, f.answerEn, f.answerNe) }))} />
            <div className="mt-8 text-center">
              <Link href="#directory" className="btn btn-outline">
                ↑ {isNe ? "गाइड निर्देशिकामा जानुहोस्" : "Back to Guide Directory"}
              </Link>
            </div>
          </div>
        </section>
      )}
    </>
  );
}
