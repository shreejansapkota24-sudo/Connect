import Link from "next/link";
import { notFound } from "next/navigation";
import { href, isLocale, pick } from "@/lib/i18n";
import { siteCtx } from "@/lib/site";
import { simpleMeta } from "@/lib/seo";
import { loadPublic } from "@/lib/public-data";
import type { ContentKey } from "@/lib/content-defaults";
import { GUIDE_SPECIALTIES } from "@/data/guide-specialties";
import { SectionHead } from "@/components/PageHero";
import { DownloadButtons } from "@/components/DownloadButtons";
import { GuidePreregForm } from "@/components/forms";
import { FaqList } from "@/components/home";
import { Icon, IconBubble } from "@/components/Icon";
import { Reveal } from "@/components/Reveal";
import { Photo } from "@/components/Photo";

type P = { params: Promise<{ locale: string }> };
export const generateMetadata = simpleMeta("/guides", "guides.title", "guides.sub");
const k = (s: string) => s as ContentKey;

/**
 * Guides page focused purely on Connect Guide onboarding and verification.
 * Guide browsing, filtering, and booking live inside the Connect User mobile app (APK/iOS coming soon).
 */
export default async function GuidesPage({ params }: P) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const [ctx, data] = await Promise.all([siteCtx(locale), loadPublic()]);
  const { t, mode } = ctx;
  const isNe = locale === "ne";
  const guideFaqs = data.faqs.find((c) => c.slug === "guides")?.faqs ?? [];
  const icons = ["tag", "users", "chat", "lock"];

  return (
    <>
      <section id="become-a-guide" className="border-b border-stone-200 bg-cream dark:border-slate-800 dark:bg-[#0E182B]">
        <div className="wrap grid items-center gap-10 py-14 sm:py-20 lg:grid-cols-2">
          <div>
            <span className="eyebrow mb-4">{t("common.nav.guides")}</span>
            <h1 className="h1">{t("guides.title")}</h1>
            <p className="lead mt-5 max-w-xl">{t("guides.sub")}</p>
            <div className="mt-8">
              <DownloadButtons t={t} locale={locale} mode={mode} app="guide" src="guides-hero" showBetaNote />
            </div>
            <p className="mt-5 rounded-xl border border-stone-200 bg-white px-4 py-3 text-sm text-ink-soft dark:border-slate-700 dark:bg-[#101C30]">
              {isNe
                ? "यात्रुका लागि गाइड छान्ने र बुकिङ गर्ने सुविधा हाम्रो आगामी Connect User मोबाइल एपमा उपलब्ध हुनेछ। "
                : "Looking to find and book a verified local guide? Guide selection and booking will launch inside the Connect User mobile app. "}
              <Link href={href(locale, "/download")} className="font-semibold text-brand-deeper underline underline-offset-2 dark:text-orange-300">
                {isNe ? "एप अपडेट पाउनुहोस्" : "Get launch updates"}
              </Link>
            </p>
          </div>
          <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-mountain">
            <Photo src={t("home.guide.image")} alt="" priority />
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <SectionHead title={t("guides.benefits")} />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {icons.map((ic, i) => (
              <Reveal key={ic} delay={i * 60} className="card">
                <IconBubble name={ic} />
                <h3 className="mt-4 text-lg font-bold">{t(k(`guides.b.${i + 1}.title`))}</h3>
                <p className="mt-2 text-sm text-ink-soft">{t(k(`guides.b.${i + 1}.text`))}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section bg-cream dark:bg-[#0E182B]">
        <div className="wrap grid gap-8 lg:grid-cols-2">
          <Reveal className="card !p-8">
            <h2 className="text-2xl font-bold">{t("guides.earn.title")}</h2>
            <p className="mt-3 text-ink-soft">{t("guides.earn.text")}</p>
          </Reveal>
          <Reveal delay={80} className="card !p-8">
            <h2 className="text-2xl font-bold">{t("guides.req.title")}</h2>
            <ul className="mt-4 space-y-3">
              {[1, 2, 3, 4].map((n) => (
                <li key={n} className="flex gap-3 text-sm sm:text-base">
                  <Icon name="check" className="mt-0.5 h-5 w-5 shrink-0 text-brand" strokeWidth={2.5} />
                  {t(k(`guides.req.${n}`))}
                </li>
              ))}
            </ul>
            <p className="mt-5 rounded-xl bg-brand-soft p-4 text-sm font-semibold text-brand-deeper dark:bg-brand/15 dark:text-orange-200">{t("guides.req.note")}</p>
          </Reveal>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <SectionHead title={t("guides.steps.title")} />
          <ol className="grid gap-4 md:grid-cols-5">
            {[1, 2, 3, 4, 5].map((n, i) => (
              <Reveal key={n} delay={i * 60}>
                <li className="card h-full text-center">
                  <span className="mx-auto inline-flex h-10 w-10 items-center justify-center rounded-xl bg-brand text-base font-bold text-white">{n}</span>
                  <p className="mt-3 font-semibold text-mountain dark:text-white">{t(k(`guides.step.${n}`))}</p>
                </li>
              </Reveal>
            ))}
          </ol>
          <div className="mt-10 flex justify-center">
            <DownloadButtons t={t} locale={locale} mode={mode} app="guide" src="guides-steps" align="center" />
          </div>
        </div>
      </section>

      <section className="section border-t border-stone-200 bg-white dark:border-slate-800 dark:bg-[#0B1322]" id="specialties">
        <div className="wrap">
          <SectionHead
            eyebrow={isNe ? "विशेषज्ञता अनुसार खोज्नुहोस्" : "Guide Specialties"}
            title={isNe ? "यात्रा प्रकार अनुसार स्थानीय गाइड" : "Explore verified guide specialties in Nepal"}
            sub={
              isNe
                ? "हिमाली पदयात्रा, सम्पदा, शहर भ्रमण, जंगल सफारी र पारिवारिक यात्राका लागि अलग गाइड श्रेणी।"
                : "Discover the exact type of licensed local guide suited to your trip."
            }
          />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {GUIDE_SPECIALTIES.map((sp) => (
              <Link key={sp.slug} href={href(locale, `/guides/specialties/${sp.slug}`)} className="card group flex flex-col">
                <IconBubble name={sp.icon} className="group-hover:bg-brand group-hover:text-white" />
                <h3 className="mt-4 text-lg font-bold group-hover:text-brand-deeper dark:group-hover:text-orange-300">
                  {pick(locale, sp.titleEn, sp.titleNe)}
                </h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-ink-soft">
                  {pick(locale, sp.taglineEn, sp.taglineNe)}
                </p>
                <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-deeper dark:text-orange-300">
                  {isNe ? "विवरण हेर्नुहोस्" : "Learn more"}
                  <Icon name="arrow" className="h-4 w-4" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section bg-cream dark:bg-[#0E182B]" id="pre-register">
        <div className="wrap max-w-3xl">
          <SectionHead title={t("guides.prereg.title")} sub={t("guides.prereg.sub")} />
          <div className="card !p-8">
            <GuidePreregForm t={t} />
          </div>
        </div>
      </section>

      {guideFaqs.length > 0 && (
        <section className="section">
          <div className="wrap max-w-3xl">
            <SectionHead title={t("guides.faq")} />
            <FaqList ctx={ctx} items={guideFaqs.map((f) => ({ id: f.id, q: pick(locale, f.questionEn, f.questionNe), a: pick(locale, f.answerEn, f.answerNe) }))} />
          </div>
        </section>
      )}
    </>
  );
}
