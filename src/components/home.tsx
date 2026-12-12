import Link from "next/link";
import type { ReactNode } from "react";
import { digits, href, pick } from "@/lib/i18n";
import { siteConfig } from "@/config/site";
import { GUIDES } from "@/data/guides";
import type { Ctx } from "@/lib/site";
import type { ContentKey } from "@/lib/content-defaults";
import type { DestinationData, FaqCategoryData, SponsorData, TestimonialData } from "@/lib/data";
import { DownloadButtons } from "./DownloadButtons";
import { QrCode } from "./QrCode";
import { Photo } from "./Photo";
import { Reveal } from "./Reveal";
import { Icon, IconBubble } from "./Icon";
import { SectionHead } from "./PageHero";
import { HowTabs } from "./HowTabs";
import { SponsorMarquee } from "./SponsorMarquee";
import { TripFinder } from "./TripFinder";
import { AppShowcase } from "./AppShowcase";
import { SwipeCarousel } from "./SwipeCarousel";
import { PaymentMethodsSection } from "./PaymentMethodsSection";
import { GuideCard } from "./GuideDirectory";
import { MountainDivider } from "./NepalAccents";
import { LazyExplainerVideo, LazyNepalMap, LazyTripQuiz } from "./DynamicHomeExtras";
import { JsonLd } from "./JsonLd";

export type HomeData = { destinations: DestinationData[]; sponsors: SponsorData[]; testimonials: TestimonialData[]; faqs: FaqCategoryData[] };

const k = (s: string) => s as ContentKey;

export function DestinationCard({ d, ctx }: { d: DestinationData; ctx: Ctx }) {
  const { locale, t } = ctx;
  const name = pick(locale, d.nameEn, d.nameNe);
  const desc = pick(locale, d.descEn, d.descNe);
  return (
    <Link
      href={`${href(locale, "/destinations")}#${d.slug}`}
      className="group relative block aspect-[4/5] overflow-hidden rounded-3xl bg-mountain shadow-card ring-1 ring-black/5 transition-all duration-500 hover:-translate-y-1.5 hover:shadow-lift"
    >
      <Photo
        src={d.imageUrl}
        alt={name}
        sizes="(min-width:1024px) 25vw, (min-width:640px) 50vw, 82vw"
        className="transition-transform duration-700 ease-out group-hover:scale-105"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-mountain-deep/90 via-mountain-deep/25 to-mountain-deep/15" />

      <div className="absolute inset-x-4 top-4 flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-black/35 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white backdrop-blur-md">
          <Icon name="map" className="h-3 w-3 text-brand-light" />
          {locale === "ne" ? "नेपाल" : "Nepal"}
        </span>
        {d.guidesCount > 0 && (
          <span className="rounded-full bg-white/95 px-3 py-1 text-xs font-bold text-mountain shadow-sm">
            {digits(locale, d.guidesCount)} {t("home.dest.guides")}
          </span>
        )}
      </div>

      <div className="absolute inset-x-0 bottom-0 p-5 text-white">
        <h3 className="text-2xl font-extrabold tracking-tight !text-white">{name}</h3>
        {desc && <p className="mt-1.5 line-clamp-2 text-sm leading-snug text-white/85">{desc}</p>}
        <span className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand-light transition-transform duration-300 group-hover:translate-x-1">
          {locale === "ne" ? "अन्वेषण गर्नुहोस्" : "Explore region"}
          <Icon name="arrow" className="h-3.5 w-3.5" />
        </span>
      </div>
    </Link>
  );
}

function Hero({ ctx, data }: { ctx: Ctx; data: HomeData }) {
  const { t, mode, base, locale } = ctx;
  const isNe = locale === "ne";

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-cream via-white to-white dark:from-[#0E182B] dark:via-[#0B1322] dark:to-[#0B1322]">
      <div className="bg-dots pointer-events-none absolute inset-0 opacity-60 dark:opacity-25" aria-hidden="true" />
      <div className="pointer-events-none absolute -left-32 top-10 h-96 w-96 rounded-full bg-brand/12 blur-3xl" aria-hidden="true" />
      <div className="pointer-events-none absolute -right-24 bottom-0 h-80 w-80 rounded-full bg-mountain/10 blur-3xl dark:bg-brand/10" aria-hidden="true" />

      <div className="wrap relative grid items-center gap-10 pb-12 pt-8 sm:gap-12 sm:pb-16 sm:pt-14 lg:grid-cols-12 lg:py-20">
        <div className="lg:col-span-6">
          <span className="eyebrow mb-4">
            <span className="h-2 w-2 rounded-full bg-brand" />
            {siteConfig.isDemo ? (isNe ? siteConfig.stats.demoBadgeNe : siteConfig.stats.demoBadgeEn) : t("home.hero.badge")}
          </span>
          <h1 className="h1">{t("home.hero.title")}</h1>
          <p className="lead mt-5 max-w-xl">{t("home.hero.sub")}</p>

          <div className="mt-8">
            <DownloadButtons t={t} locale={locale} mode={mode} src="hero" showBetaNote />
          </div>

          {/* Trust micro-strip */}
          <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-semibold text-ink-soft sm:text-sm">
            <span className="inline-flex items-center gap-1.5">
              <Icon name="check" className="h-4 w-4 text-brand" strokeWidth={2.5} />
              {t("home.safety.1.title")}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Icon name="check" className="h-4 w-4 text-brand" strokeWidth={2.5} />
              {t("home.feat.5.title")}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Icon name="check" className="h-4 w-4 text-brand" strokeWidth={2.5} />
              {t("home.feat.4.title")}
            </span>
          </div>

          {/* Desktop QR card */}
          <div className="mt-8 hidden w-fit items-center gap-4 rounded-3xl border border-stone-200/80 bg-white/95 p-3 pr-5 shadow-card dark:border-slate-700 dark:bg-slate-900 md:flex">
            <QrCode url={`${base}/go/user/auto?src=qr`} label={t("common.scan")} size={88} className="!p-1 !shadow-none" />
            <div className="max-w-[190px]">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand-deeper">
                <Icon name="qr" className="h-4 w-4" />
                {isNe ? "तुरुन्त इन्स्टल" : "Instant install"}
              </span>
              <p className="mt-1 text-sm font-semibold text-mountain dark:text-slate-200">{t("common.scan")}</p>
            </div>
          </div>
        </div>

        {/* Hero Visual */}
        <div className="relative lg:col-span-6">
          <div className="relative aspect-[16/11] overflow-hidden rounded-[2rem] bg-mountain shadow-lift ring-1 ring-black/10 sm:aspect-[5/4]">
            <Photo src={t("home.hero.image")} alt={t("home.hero.alt")} priority sizes="(min-width:1024px) 50vw, 100vw" />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-mountain-deep/80 via-mountain-deep/25 to-transparent p-5 pt-16 text-white">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-bold tracking-wide text-white/95">
                  {isNe ? "हिमाली पदमार्ग · स्थानीय विशेषज्ञसँग" : "Himalayan Trails · Guided by Locals"}
                </p>
                <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-semibold backdrop-blur-md">
                  {isNe ? "नेपालभर उपलब्ध" : "Across Nepal"}
                </span>
              </div>
            </div>
          </div>

          <div className="animate-floatSlow absolute -bottom-4 left-3 flex items-center gap-3 rounded-2xl border border-stone-100 bg-white/95 px-4 py-3 shadow-lift backdrop-blur dark:border-slate-700 dark:bg-slate-900/95 sm:-left-5">
            <IconBubble name="shield" className="!h-10 !w-10 !rounded-xl" />
            <div>
              <span className="block text-sm font-extrabold text-mountain dark:text-white">{t("home.safety.1.title")}</span>
              <span className="block text-[11px] font-medium text-ink-mute">{t("home.safety.2.title")}</span>
            </div>
          </div>

          <div className="animate-floatSlow [animation-delay:1.5s] absolute -top-4 right-3 hidden items-center gap-3 rounded-2xl border border-stone-100 bg-white/95 px-4 py-3 shadow-lift backdrop-blur dark:border-slate-700 dark:bg-slate-900/95 sm:flex">
            <IconBubble name="verified" className="!h-10 !w-10 !rounded-xl" />
            <div>
              <span className="block text-sm font-extrabold text-mountain dark:text-white">{t("home.feat.6.title")}</span>
              <span className="block text-[11px] font-medium text-ink-mute">{isNe ? "पारदर्शी समीक्षा" : "Transparent ratings"}</span>
            </div>
          </div>
        </div>
      </div>

      {data.destinations.length > 0 && (
        <div className="wrap relative pb-10">
          <TripFinder
            locale={locale}
            destinations={data.destinations.map((d) => ({ slug: d.slug, name: pick(locale, d.nameEn, d.nameNe), guidesCount: d.guidesCount }))}
          />
        </div>
      )}
    </section>
  );
}

/**
 * Single source of truth for homepage numbers (config/site.ts).
 * When `showStats` is false (demo mode), renders an honest trust-promise strip instead of inflated counters.
 */
function Stats({ ctx }: { ctx: Ctx }) {
  const { t, locale } = ctx;
  const isNe = locale === "ne";

  if (!siteConfig.stats.showStats) {
    const promises = [
      { i: "shield", title: isNe ? "म्यानुअल कागजात जाँच" : "Manual ID & Licence Checks", sub: isNe ? "प्रत्येक गाइड एडमिन स्वीकृत" : "Every guide admin-approved" },
      { i: "tag", title: isNe ? "बिचौलिया बिना उचित मूल्य" : "Direct Fair Negotiation", sub: isNe ? "गाइडसँग सिधै मूल्य सहमति" : "Agree rates straight with locals" },
      { i: "card", title: isNe ? "नेपाली र अन्तर्राष्ट्रिय भुक्तानी" : "eSewa, Khalti & Cards", sub: isNe ? "सुरक्षित एप-भित्रै बुकिङ" : "Protected in-app bookings" },
      { i: "globe", title: isNe ? "अंग्रेजी र नेपाली भाषा" : "English & नेपाली", sub: isNe ? "स्थानीय र विदेशी यात्रुका लागि" : "Built for travellers & locals" },
    ];
    return (
      <section className="wrap relative z-10 mt-2">
        <div className="grid gap-4 rounded-4xl bg-mountain p-6 text-white shadow-lift sm:grid-cols-2 lg:grid-cols-4 sm:p-8">
          {promises.map((p) => (
            <div key={p.title} className="flex items-start gap-3.5">
              <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/10 text-brand-light">
                <Icon name={p.i} />
              </span>
              <div>
                <p className="text-sm font-extrabold text-white">{p.title}</p>
                <p className="mt-0.5 text-xs text-slate-300">{p.sub}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    );
  }

  const items = [
    { v: siteConfig.stats.verifiedGuides, l: t("home.stats.guides"), i: "shield" },
    { v: siteConfig.stats.destinationsCovered, l: t("home.stats.destinations"), i: "map" },
    { v: siteConfig.stats.tripsBooked, l: t("home.stats.trips"), i: "compass" },
  ];
  return (
    <section className="wrap relative z-10 mt-2">
      <dl className="relative grid gap-6 overflow-hidden rounded-4xl bg-mountain p-7 text-white shadow-lift sm:grid-cols-3 sm:divide-x sm:divide-white/10 sm:p-9">
        {items.map((s) => (
          <Reveal key={s.l} className="relative flex items-center gap-4 sm:justify-center sm:px-6">
            <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-white/10 text-brand-light">
              <Icon name={s.i} />
            </span>
            <div>
              <dd className="font-display text-3xl font-extrabold tabular-nums sm:text-4xl">{digits(locale, s.v)}</dd>
              <dt className="mt-0.5 text-sm font-medium text-slate-300">{s.l}</dt>
            </div>
          </Reveal>
        ))}
      </dl>
    </section>
  );
}

/** 60-second "Introducing Connect" explainer video section + VideoObject JSON-LD. */
function ExplainerSection({ ctx }: { ctx: Ctx }) {
  const { locale, base } = ctx;
  const isNe = locale === "ne";
  return (
    <section className="section !pb-10" id="introducing-connect">
      <div className="wrap">
        <SectionHead
          eyebrow={isNe ? "६० सेकेन्डको परिचय" : "60-Second Walkthrough"}
          title={isNe ? "Connect परिचय — कसरी प्रयोग गर्ने" : "Introducing Connect"}
          sub={
            isNe
              ? "यात्रु र स्थानीय गाइड दुवैका लागि Connect के हो र यसलाई कसरी सही तरिकाले प्रयोग गर्ने भन्ने छोटो भिडियो।"
              : "See what Connect is and the step-by-step way to find, verify, negotiate and book local guides in Nepal."
          }
        />
        <LazyExplainerVideo locale={locale} />
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "VideoObject",
            name: "Introducing Connect — Nepal's Marketplace for Verified Local Guides",
            description: "60-second walkthrough explaining how travellers and verified local guides use Connect across Nepal.",
            thumbnailUrl: [`${base}${siteConfig.video.poster}`],
            uploadDate: "2026-12-12T00:00:00+05:45",
            duration: "PT1M",
            contentUrl: `${base}${siteConfig.video.src}`,
          }}
        />
      </div>
    </section>
  );
}

const FEATURE_ICONS = ["search", "users", "chat", "shield", "tag", "star"];

export function FeatureGrid({ ctx }: { ctx: Ctx }) {
  const { t } = ctx;
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {FEATURE_ICONS.map((icon, i) => (
        <Reveal key={icon} delay={i * 50} className="card group relative overflow-hidden">
          <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-transparent via-brand/0 to-transparent transition-all duration-300 group-hover:via-brand" />
          <IconBubble name={icon} className="group-hover:scale-105 group-hover:bg-brand group-hover:text-white" />
          <h3 className="mt-5 text-xl font-bold">{t(k(`home.feat.${i + 1}.title`))}</h3>
          <p className="mt-2 leading-relaxed text-ink-soft">{t(k(`home.feat.${i + 1}.text`))}</p>
        </Reveal>
      ))}
    </div>
  );
}

function Features({ ctx }: { ctx: Ctx }) {
  return (
    <section className="section">
      <div className="wrap">
        <SectionHead eyebrow={ctx.locale === "ne" ? "किन Connect?" : "Why Connect"} title={ctx.t("home.feat.title")} sub={ctx.t("home.feat.sub")} />
        <FeatureGrid ctx={ctx} />
        <AppShowcase locale={ctx.locale} />
      </div>
    </section>
  );
}

export function HowBlock({ ctx }: { ctx: Ctx }) {
  const { t } = ctx;
  const steps = (p: "t" | "g") => [1, 2, 3, 4].map((n) => ({ title: t(k(`home.how.${p}.${n}.title`)), text: t(k(`home.how.${p}.${n}.text`)) }));
  return <HowTabs tourist={steps("t")} guide={steps("g")} touristLabel={t("home.how.tab.tourist")} guideLabel={t("home.how.tab.guide")} />;
}

function How({ ctx }: { ctx: Ctx }) {
  return (
    <section className="section bg-cream/80 dark:bg-[#0E182B]">
      <div className="wrap">
        <SectionHead eyebrow={ctx.locale === "ne" ? "प्रक्रिया" : "Simple process"} title={ctx.t("home.how.title")} sub={ctx.t("home.how.sub")} />
        <HowBlock ctx={ctx} />
      </div>
    </section>
  );
}

function Destinations({ ctx, data }: { ctx: Ctx; data: HomeData }) {
  const list = data.destinations.filter((d) => d.featured).slice(0, 4);
  if (!list.length) return null;
  const isNe = ctx.locale === "ne";

  return (
    <>
      <section className="section">
        <div className="wrap">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <span className="eyebrow mb-3">{isNe ? "नेपाल अन्वेषण" : "Explore Nepal"}</span>
              <h2 className="h2">{ctx.t("home.dest.title")}</h2>
              <p className="lead mt-3">{ctx.t("home.dest.sub")}</p>
            </div>
            <Link href={href(ctx.locale, "/destinations")} className="btn btn-outline">
              {ctx.t("common.seeAll")} <Icon name="arrow" className="h-4 w-4" />
            </Link>
          </div>
          <SwipeCarousel
            label={ctx.t("home.dest.title")}
            desktopCols="md:grid-cols-2 lg:grid-cols-4"
            items={list.map((d) => (
              <DestinationCard key={d.id} d={d} ctx={ctx} />
            ))}
          />

          {/* Interactive inline SVG Nepal map */}
          <div className="mt-12">
            <LazyNepalMap locale={ctx.locale} />
          </div>
        </div>
      </section>

      {/* Preview verified guides carousel */}
      <section className="section bg-cream/80 dark:bg-[#0E182B]">
        <div className="wrap">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <span className="eyebrow mb-3">{isNe ? "पूर्वावलोकन गाइड निर्देशिका" : "Preview Guide Directory"}</span>
              <h2 className="h2">{isNe ? "नेपालभरका स्थानीय गाइड चिन्नुहोस्" : "Meet local guides across Nepal"}</h2>
              <p className="lead mt-2">{isNe ? "डेमो पूर्वावलोकन प्रोफाइल — क्षेत्र, भाषा र विशेषज्ञताअनुसार छान्नुहोस्।" : "Sample preview profiles — filter by region, language, speciality and daily rate."}</p>
            </div>
            <Link href={href(ctx.locale, "/guides")} className="btn btn-outline">
              {isNe ? "सबै गाइड हेर्नुहोस्" : "Browse directory"} <Icon name="arrow" className="h-4 w-4" />
            </Link>
          </div>
          <SwipeCarousel
            label="Preview guides"
            desktopCols="md:grid-cols-2 lg:grid-cols-4"
            items={GUIDES.slice(0, 4).map((g) => (
              <GuideCard key={g.slug} g={g} locale={ctx.locale} />
            ))}
          />
        </div>
      </section>

      {/* 3-step Plan My Trip Quiz */}
      <section className="section">
        <div className="wrap">
          <LazyTripQuiz locale={ctx.locale} />
        </div>
      </section>

      <PaymentMethodsSection locale={ctx.locale} />
    </>
  );
}

function GuideBanner({ ctx }: { ctx: Ctx }) {
  const { t, mode, locale } = ctx;
  return (
    <section className="section !py-10 sm:!py-14">
      <div className="wrap">
        <div className="relative grid overflow-hidden rounded-4xl bg-gradient-to-br from-[#D84700] via-[#B93C00] to-mountain text-white shadow-lift lg:grid-cols-2">
          <div className="relative z-10 p-8 sm:p-12 lg:p-14">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/15 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-white backdrop-blur">
              {locale === "ne" ? "स्थानीय गाइड साझेदार" : "Partner with Connect"}
            </span>
            <h2 className="h2 mt-4 !text-white">{t("home.guide.title")}</h2>
            <p className="mt-4 max-w-lg text-lg leading-relaxed text-white/90">{t("home.guide.text")}</p>
            <ul className="mt-7 grid gap-3 sm:grid-cols-2">
              {[1, 2, 3, 4].map((n) => (
                <li key={n} className="flex items-center gap-2.5 rounded-2xl border border-white/15 bg-white/10 px-3.5 py-2.5 text-sm font-semibold backdrop-blur-sm">
                  <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white text-[#A83800]">
                    <Icon name="check" className="h-3.5 w-3.5" strokeWidth={3} />
                  </span>
                  {t(k(`home.guide.b${n}`))}
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link href={`${href(locale, "/guides")}#become-a-guide`} className="btn btn-white">
                {t("home.guide.cta")}
                <Icon name="arrow" className="h-4 w-4" />
              </Link>
            </div>
            <div className="mt-6">
              <DownloadButtons t={t} locale={locale} mode={mode} app="guide" src="guide-banner" variant="onBrand" size="md" />
            </div>
          </div>
          <div className="relative min-h-[260px] lg:min-h-full">
            <Photo src={t("home.guide.image")} alt="" sizes="(min-width:1024px) 50vw, 100vw" />
            <div className="absolute inset-0 bg-gradient-to-t from-mountain/60 via-transparent to-transparent lg:bg-gradient-to-r lg:from-mountain/50 lg:via-transparent" aria-hidden="true" />
          </div>
        </div>
      </div>
    </section>
  );
}

export function SafetyGrid({ ctx }: { ctx: Ctx }) {
  const { t } = ctx;
  const icons = ["shield", "doc", "chat", "heart"];
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {icons.map((icon, i) => (
        <Reveal key={icon} delay={i * 50} className="card group">
          <IconBubble name={icon} className="group-hover:scale-105 group-hover:bg-brand group-hover:text-white" />
          <h3 className="mt-5 text-lg font-bold">{t(k(`home.safety.${i + 1}.title`))}</h3>
          <p className="mt-2 text-sm leading-relaxed text-ink-soft">{t(k(`home.safety.${i + 1}.text`))}</p>
        </Reveal>
      ))}
    </div>
  );
}

function Safety({ ctx }: { ctx: Ctx }) {
  return (
    <section className="section bg-brand-soft/60 dark:bg-[#0E182B]">
      <div className="wrap">
        <SectionHead eyebrow={ctx.locale === "ne" ? "विश्वास र सुरक्षा" : "Trust & safety"} title={ctx.t("home.safety.title")} sub={ctx.t("home.safety.sub")} />
        <SafetyGrid ctx={ctx} />
        <div className="mt-10 text-center">
          <Link href={href(ctx.locale, "/safety")} className="btn btn-outline">
            {ctx.locale === "ne" ? "सुरक्षा र प्रमाणीकरण हेर्नुहोस्" : "Explore safety & verification"} <Icon name="arrow" className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}

function Sponsors({ ctx, data }: { ctx: Ctx; data: HomeData }) {
  if (!data.sponsors.length) return null;
  return (
    <section className="border-y border-stone-100 py-12 dark:border-slate-800">
      <div className="wrap">
        <p className="mb-6 text-center text-xs font-bold uppercase tracking-[0.2em] text-ink-mute">{ctx.t("home.sponsors.title")}</p>
        <SponsorMarquee sponsors={data.sponsors} />
      </div>
    </section>
  );
}

export function TestimonialGrid({ ctx, items }: { ctx: Ctx; items: TestimonialData[] }) {
  const { locale } = ctx;
  const cards = items.slice(0, 6).map((x) => (
    <figure key={x.id} className="card relative flex h-full flex-col">
      <div className="flex items-center justify-between gap-2">
        <div className="flex gap-0.5 text-brand" role="img" aria-label={`${x.rating} out of 5 stars`}>
          {Array.from({ length: x.rating }).map((_, n) => (
            <Icon key={n} name="star" className="h-4 w-4 fill-current" />
          ))}
        </div>
        <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
          {locale === "ne" ? "नमुना प्रतिक्रिया (बेटा)" : "Sample feedback (beta)"}
        </span>
      </div>
      <blockquote className="mt-4 flex-1 text-base leading-relaxed text-ink">“{pick(locale, x.quoteEn, x.quoteNe)}”</blockquote>
      <figcaption className="mt-6 flex items-center gap-3 border-t border-stone-100 pt-4 dark:border-slate-800">
        <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-mountain text-base font-extrabold text-white shadow-sm">
          {x.name.slice(0, 1)}
        </span>
        <span>
          <span className="block font-bold text-mountain dark:text-white">{x.name}</span>
          <span className="text-xs font-medium text-ink-mute">{pick(locale, x.roleEn, x.roleNe)}</span>
        </span>
      </figcaption>
    </figure>
  ));

  return <SwipeCarousel label="Sample feedback" desktopCols="md:grid-cols-3" items={cards} />;
}

function Testimonials({ ctx, data }: { ctx: Ctx; data: HomeData }) {
  if (!data.testimonials.length) return null;
  return (
    <section className="section bg-cream/80 dark:bg-[#0E182B]">
      <div className="wrap">
        <SectionHead
          eyebrow={ctx.locale === "ne" ? "नमुना प्रतिक्रिया (बेटा)" : "Sample feedback (beta)"}
          title={ctx.t("home.testi.title")}
        />
        <TestimonialGrid ctx={ctx} items={data.testimonials} />
      </div>
    </section>
  );
}

export function FaqList({ ctx, items }: { ctx: Ctx; items: { id: string; q: string; a: string }[] }) {
  void ctx;
  return (
    <div className="space-y-3">
      {items.map((i) => (
        <details key={i.id} className="group rounded-2xl border border-stone-200/90 bg-white p-5 transition-all duration-200 hover:border-brand/35 open:border-brand/30 open:bg-brand-soft/25 open:shadow-card dark:border-slate-800 dark:bg-[#101C30]">
          <summary className="flex min-h-[32px] cursor-pointer list-none items-center justify-between gap-4 text-base font-bold text-mountain dark:text-white sm:text-lg">
            {i.q}
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-soft text-xl leading-none text-brand-deeper transition-transform duration-200 group-open:rotate-45 group-open:bg-brand group-open:text-white">
              +
            </span>
          </summary>
          <p className="mt-3.5 whitespace-pre-line text-sm leading-relaxed text-ink-soft sm:text-base">{i.a}</p>
        </details>
      ))}
    </div>
  );
}

function Faq({ ctx, data }: { ctx: Ctx; data: HomeData }) {
  const { locale } = ctx;
  const all = data.faqs.flatMap((c) => c.faqs);
  const featured = (all.filter((f) => f.featured).length ? all.filter((f) => f.featured) : all).slice(0, 6);
  if (!featured.length) return null;
  return (
    <section className="section">
      <div className="wrap max-w-3xl">
        <SectionHead eyebrow="FAQ" title={ctx.t("home.faq.title")} />
        <FaqList ctx={ctx} items={featured.map((f) => ({ id: f.id, q: pick(locale, f.questionEn, f.questionNe), a: pick(locale, f.answerEn, f.answerNe) }))} />
        <div className="mt-9 text-center">
          <Link href={href(locale, "/help")} className="btn btn-outline">
            {ctx.t("common.seeAll")} <Icon name="arrow" className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}

export function FinalCta({ ctx }: { ctx: Ctx }) {
  const { t, mode, locale } = ctx;
  return (
    <section className="section !pt-6">
      <div className="wrap">
        <div className="relative overflow-hidden rounded-4xl bg-gradient-to-br from-mountain-deep via-mountain to-mountain-deep px-6 py-14 text-center text-white shadow-lift sm:px-12 sm:py-20">
          <div className="bg-dots pointer-events-none absolute inset-0 opacity-20" aria-hidden="true" />
          <div className="pointer-events-none absolute -right-20 -top-20 h-80 w-80 rounded-full bg-brand/35 blur-3xl" aria-hidden="true" />
          <h2 className="h2 relative !text-white">{t("home.cta.title")}</h2>
          <p className="relative mx-auto mt-4 max-w-xl text-lg text-slate-300">{t("home.cta.sub")}</p>
          <div className="relative mt-9 flex justify-center">
            <DownloadButtons t={t} locale={locale} mode={mode} src="final-cta" align="center" showBetaNote variant="brand" />
          </div>
        </div>
      </div>
    </section>
  );
}

export function renderHomeSection(id: string, ctx: Ctx, data: HomeData): ReactNode {
  switch (id) {
    case "hero":
      return (
        <>
          <Hero ctx={ctx} data={data} />
        </>
      );
    case "stats":
      return (
        <>
          <Stats ctx={ctx} />
          <ExplainerSection ctx={ctx} />
          <MountainDivider />
        </>
      );
    case "features":
      return <Features ctx={ctx} />;
    case "how":
      return <How ctx={ctx} />;
    case "destinations":
      return <Destinations ctx={ctx} data={data} />;
    case "guide":
      return <GuideBanner ctx={ctx} />;
    case "safety":
      return <Safety ctx={ctx} />;
    case "sponsors":
      return <Sponsors ctx={ctx} data={data} />;
    case "testimonials":
      return <Testimonials ctx={ctx} data={data} />;
    case "faq":
      return <Faq ctx={ctx} data={data} />;
    case "cta":
      return <FinalCta ctx={ctx} />;
    default:
      return null;
  }
}
