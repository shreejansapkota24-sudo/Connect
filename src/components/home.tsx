import Link from "next/link";
import type { ReactNode } from "react";
import { digits, href, pick } from "@/lib/i18n";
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

export type HomeData = { destinations: DestinationData[]; sponsors: SponsorData[]; testimonials: TestimonialData[]; faqs: FaqCategoryData[] };

const k = (s: string) => s as ContentKey;

export function DestinationCard({ d, ctx }: { d: DestinationData; ctx: Ctx }) {
  const { locale, t } = ctx;
  const name = pick(locale, d.nameEn, d.nameNe);
  const desc = pick(locale, d.descEn, d.descNe);
  return (
    <Link
      href={`${href(locale, "/destinations")}#${d.slug}`}
      className="group relative block aspect-[4/5] overflow-hidden rounded-3xl bg-stone-900 shadow-card ring-1 ring-black/5 transition-all duration-500 hover:-translate-y-2 hover:shadow-lift"
    >
      <Photo
        src={d.imageUrl}
        alt={name}
        sizes="(min-width:1024px) 25vw, (min-width:640px) 50vw, 100vw"
        className="transition-transform duration-700 ease-out group-hover:scale-110"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-stone-950/90 via-stone-950/25 to-stone-950/15 transition-opacity duration-300 group-hover:from-stone-950/95" />

      {/* Top location & verified guides pills */}
      <div className="absolute inset-x-4 top-4 flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-black/35 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white backdrop-blur-md">
          <Icon name="map" className="h-3 w-3 text-brand-light" />
          {locale === "ne" ? "नेपाल" : "Nepal"}
        </span>
        {d.guidesCount > 0 && (
          <span className="rounded-full bg-white/95 px-3 py-1 text-xs font-bold text-stone-900 shadow-sm backdrop-blur">
            {digits(locale, d.guidesCount)} {t("home.dest.guides")}
          </span>
        )}
      </div>

      {/* Bottom editorial caption */}
      <div className="absolute inset-x-0 bottom-0 p-5 text-white">
        <h3 className="text-2xl font-extrabold tracking-tight !text-white">{name}</h3>
        {desc && <p className="mt-1.5 line-clamp-2 text-sm leading-snug text-white/80 transition-colors group-hover:text-white/95">{desc}</p>}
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

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-brand-soft/90 via-white to-white">
      <div className="bg-dots pointer-events-none absolute inset-0 opacity-65" aria-hidden="true" />
      <div className="pointer-events-none absolute -left-32 top-10 h-96 w-96 rounded-full bg-brand/15 blur-3xl" aria-hidden="true" />
      <div className="pointer-events-none absolute -right-24 bottom-0 h-80 w-80 rounded-full bg-amber-300/20 blur-3xl" aria-hidden="true" />

      <div className="wrap relative grid items-center gap-10 pb-14 pt-10 sm:gap-12 sm:pb-20 sm:pt-16 lg:grid-cols-12 lg:py-20">
        <div className="animate-fadeUp lg:col-span-6">
          <span className="eyebrow mb-5">
            <span className="h-2 w-2 rounded-full bg-brand" />
            {t("home.hero.badge")}
          </span>
          <h1 className="h1">{t("home.hero.title")}</h1>
          <p className="lead mt-5 max-w-xl">{t("home.hero.sub")}</p>

          <div className="mt-8">
            <DownloadButtons t={t} mode={mode} src="hero" showBetaNote />
          </div>

          {/* Trust micro-strip */}
          <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-semibold text-stone-600 sm:text-sm">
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
          <div className="mt-8 hidden w-fit items-center gap-4 rounded-3xl border border-stone-200/80 bg-white/90 p-3 pr-5 shadow-card backdrop-blur transition hover:-translate-y-0.5 hover:shadow-lift md:flex">
            <QrCode url={`${base}/go/user/auto?src=qr`} label={t("common.scan")} size={92} className="!shadow-none !p-1" />
            <div className="max-w-[190px]">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand-deeper">
                <Icon name="qr" className="h-4 w-4" />
                {locale === "ne" ? "तुरुन्त इन्स्टल" : "Instant install"}
              </span>
              <p className="mt-1 text-sm font-semibold text-stone-700">{t("common.scan")}</p>
            </div>
          </div>
        </div>

        {/* Hero Visual */}
        <div className="relative animate-fadeUp [animation-delay:140ms] lg:col-span-6">
          <div className="relative aspect-[16/11] overflow-hidden rounded-[2rem] bg-stone-900 shadow-lift ring-1 ring-black/10 sm:aspect-[5/4]">
            <Photo src={t("home.hero.image")} alt={t("home.hero.alt")} priority sizes="(min-width:1024px) 50vw, 100vw" className="transition-transform duration-700 hover:scale-[1.03]" />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 via-black/25 to-transparent p-5 pt-16 text-white">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-bold tracking-wide text-white/95">
                  {locale === "ne" ? "हिमाली पदमार्ग · स्थानीय विशेषज्ञसँग" : "Himalayan Trails · Guided by Locals"}
                </p>
                <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-semibold backdrop-blur-md">
                  {locale === "ne" ? "नेपालभर उपलब्ध" : "Across Nepal"}
                </span>
              </div>
            </div>
          </div>

          {/* Floating badge 1 */}
          <div className="animate-floatSlow absolute -bottom-4 left-3 flex items-center gap-3 rounded-2xl border border-stone-100 bg-white/95 px-4 py-3 shadow-lift backdrop-blur sm:-left-5">
            <IconBubble name="shield" className="!h-10 !w-10 !rounded-xl" />
            <div>
              <span className="block text-sm font-extrabold text-stone-900">{t("home.safety.1.title")}</span>
              <span className="block text-[11px] font-medium text-stone-500">{t("home.safety.2.title")}</span>
            </div>
          </div>

          {/* Floating badge 2 */}
          <div className="animate-floatSlow [animation-delay:1.5s] absolute -top-4 right-3 hidden items-center gap-3 rounded-2xl border border-stone-100 bg-white/95 px-4 py-3 shadow-lift backdrop-blur sm:flex">
            <IconBubble name="star" className="!h-10 !w-10 !rounded-xl" />
            <div>
              <span className="block text-sm font-extrabold text-stone-900">{t("home.feat.6.title")}</span>
              <span className="block text-[11px] font-medium text-stone-500">{locale === "ne" ? "वास्तविक यात्रु समीक्षा" : "Real traveller ratings"}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Nepal Trip Quick-Finder */}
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

function Stats({ ctx }: { ctx: Ctx }) {
  const { t, settings, locale } = ctx;
  const items = [
    { v: settings.statGuides, l: t("home.stats.guides"), i: "shield" },
    { v: settings.statDestinations, l: t("home.stats.destinations"), i: "map" },
    { v: settings.statTrips, l: t("home.stats.trips"), i: "compass" },
  ];
  return (
    <section className="wrap relative z-10 mt-2">
      <dl className="relative grid gap-6 overflow-hidden rounded-4xl bg-gradient-to-r from-stone-950 via-stone-900 to-stone-950 p-7 text-white shadow-lift sm:grid-cols-3 sm:divide-x sm:divide-white/10 sm:p-9">
        <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-brand/25 blur-3xl" aria-hidden="true" />
        {items.map((s) => (
          <Reveal key={s.l} className="relative flex items-center gap-4 sm:justify-center sm:px-6">
            <span className="inline-flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-white/10 p-3 text-brand-light">
              <Icon name={s.i} />
            </span>
            <div>
              <dd className="text-3xl font-extrabold tabular-nums tracking-tight sm:text-4xl">{digits(locale, s.v)}</dd>
              <dt className="mt-0.5 text-sm font-medium text-stone-300">{s.l}</dt>
            </div>
          </Reveal>
        ))}
      </dl>
    </section>
  );
}

const FEATURE_ICONS = ["search", "users", "chat", "shield", "tag", "star"];

export function FeatureGrid({ ctx }: { ctx: Ctx }) {
  const { t } = ctx;
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {FEATURE_ICONS.map((icon, i) => (
        <Reveal key={icon} delay={i * 60} className="card group relative overflow-hidden">
          <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-transparent via-brand/0 to-transparent transition-all duration-300 group-hover:via-brand" />
          <IconBubble name={icon} className="transition-all duration-300 group-hover:scale-105 group-hover:bg-brand group-hover:text-white" />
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
        <SectionHead eyebrow={ctx.locale === "ne" ? "विशेषताहरू" : "Features"} title={ctx.t("home.feat.title")} sub={ctx.t("home.feat.sub")} />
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
    <section className="section bg-stone-50/90">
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
  return (
    <section className="section">
      <div className="wrap">
        <div className="mb-12 flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <span className="eyebrow mb-3">{ctx.locale === "ne" ? "नेपाल अन्वेषण" : "Explore Nepal"}</span>
            <h2 className="h2">{ctx.t("home.dest.title")}</h2>
            <p className="lead mt-3">{ctx.t("home.dest.sub")}</p>
          </div>
          <Link href={href(ctx.locale, "/destinations")} className="btn btn-outline">
            {ctx.t("common.seeAll")} <Icon name="arrow" className="h-5 w-5" />
          </Link>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {list.map((d, i) => (
            <Reveal key={d.id} delay={i * 75}>
              <DestinationCard d={d} ctx={ctx} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function GuideBanner({ ctx }: { ctx: Ctx }) {
  const { t, mode, locale } = ctx;
  return (
    <section className="section !py-8 sm:!py-14">
      <div className="wrap">
        <div className="relative grid overflow-hidden rounded-4xl bg-gradient-to-br from-brand via-brand-dark to-brand-deeper text-white shadow-lift lg:grid-cols-2">
          <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-white/10 blur-3xl" aria-hidden="true" />
          <div className="relative z-10 p-8 sm:p-12 lg:p-14">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/15 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-white backdrop-blur">
              {locale === "ne" ? "स्थानीय गाइड साझेदार" : "Partner with Connect"}
            </span>
            <h2 className="h2 mt-4 !text-white">{t("home.guide.title")}</h2>
            <p className="mt-4 max-w-lg text-lg leading-relaxed text-white/90">{t("home.guide.text")}</p>
            <ul className="mt-7 grid gap-3 sm:grid-cols-2">
              {[1, 2, 3, 4].map((n) => (
                <li key={n} className="flex items-center gap-2.5 rounded-2xl border border-white/15 bg-white/10 px-3.5 py-2.5 text-sm font-semibold backdrop-blur-sm">
                  <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white text-brand-deeper">
                    <Icon name="check" className="h-3.5 w-3.5" strokeWidth={3} />
                  </span>
                  {t(k(`home.guide.b${n}`))}
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link href={href(locale, "/guides")} className="btn btn-white">
                {t("home.guide.cta")}
                <Icon name="arrow" className="h-4 w-4" />
              </Link>
            </div>
            <div className="mt-6">
              <DownloadButtons t={t} mode={mode} app="guide" src="guide-banner" variant="onBrand" size="md" />
            </div>
          </div>
          <div className="relative min-h-[280px] lg:min-h-full">
            <Photo src={t("home.guide.image")} alt="" sizes="(min-width:1024px) 50vw, 100vw" />
            <div className="absolute inset-0 bg-gradient-to-t from-brand-deeper/60 via-transparent to-transparent lg:bg-gradient-to-r lg:from-brand-dark/55 lg:via-transparent" aria-hidden="true" />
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
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
      {icons.map((icon, i) => (
        <Reveal key={icon} delay={i * 60} className="card group">
          <IconBubble name={icon} className="transition-all duration-300 group-hover:scale-105 group-hover:bg-brand group-hover:text-white" />
          <h3 className="mt-5 text-lg font-bold">{t(k(`home.safety.${i + 1}.title`))}</h3>
          <p className="mt-2 text-sm leading-relaxed text-ink-soft">{t(k(`home.safety.${i + 1}.text`))}</p>
        </Reveal>
      ))}
    </div>
  );
}

function Safety({ ctx }: { ctx: Ctx }) {
  return (
    <section className="section bg-gradient-to-b from-brand-soft/80 to-brand-soft/40">
      <div className="wrap">
        <SectionHead eyebrow={ctx.locale === "ne" ? "विश्वास र सुरक्षा" : "Trust & safety"} title={ctx.t("home.safety.title")} sub={ctx.t("home.safety.sub")} />
        <SafetyGrid ctx={ctx} />
        <div className="mt-10 text-center">
          <Link href={href(ctx.locale, "/safety")} className="btn btn-outline">
            {ctx.t("common.learnMore")} <Icon name="arrow" className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}

function Sponsors({ ctx, data }: { ctx: Ctx; data: HomeData }) {
  if (!data.sponsors.length) return null;
  return (
    <section className="border-y border-stone-100 py-12">
      <div className="wrap">
        <p className="mb-6 text-center text-xs font-bold uppercase tracking-[0.2em] text-stone-400">{ctx.t("home.sponsors.title")}</p>
        <SponsorMarquee sponsors={data.sponsors} />
      </div>
    </section>
  );
}

export function TestimonialGrid({ ctx, items }: { ctx: Ctx; items: TestimonialData[] }) {
  const { locale } = ctx;
  return (
    <div className="grid gap-6 md:grid-cols-3">
      {items.slice(0, 6).map((x, i) => (
        <Reveal key={x.id} delay={i * 70} className="card relative flex flex-col">
          <div className="flex items-center justify-between gap-2">
            <div className="flex gap-0.5 text-brand" aria-label={`${x.rating} / 5`}>
              {Array.from({ length: x.rating }).map((_, n) => (
                <Icon key={n} name="star" className="h-4 w-4 fill-current" />
              ))}
            </div>
            <span className="rounded-full bg-stone-100 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-stone-600">
              {x.kind === "GUIDE" ? (locale === "ne" ? "गाइड" : "Guide") : locale === "ne" ? "यात्रु" : "Traveller"}
            </span>
          </div>
          <blockquote className="mt-4 flex-1 text-base leading-relaxed text-stone-800 sm:text-[17px]">“{pick(locale, x.quoteEn, x.quoteNe)}”</blockquote>
          <figcaption className="mt-6 flex items-center gap-3 border-t border-stone-100 pt-4">
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-brand to-brand-dark text-base font-extrabold text-white shadow-sm">
              {x.name.slice(0, 1)}
            </span>
            <span>
              <span className="block font-bold text-stone-900">{x.name}</span>
              <span className="text-xs font-medium text-ink-mute">{pick(locale, x.roleEn, x.roleNe)}</span>
            </span>
          </figcaption>
        </Reveal>
      ))}
    </div>
  );
}

function Testimonials({ ctx, data }: { ctx: Ctx; data: HomeData }) {
  if (!data.testimonials.length) return null;
  return (
    <section className="section bg-stone-50/90">
      <div className="wrap">
        <SectionHead eyebrow={ctx.locale === "ne" ? "समुदायका अनुभव" : "Community stories"} title={ctx.t("home.testi.title")} />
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
        <details key={i.id} className="group rounded-2xl border border-stone-200/90 bg-white p-5 transition-all duration-200 hover:border-brand/35 open:border-brand/30 open:bg-brand-soft/25 open:shadow-card">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-base font-bold text-stone-900 sm:text-lg">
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
  const { t, mode } = ctx;
  return (
    <section className="section !pt-8">
      <div className="wrap">
        <div className="relative overflow-hidden rounded-4xl bg-gradient-to-br from-stone-950 via-stone-900 to-stone-950 px-6 py-16 text-center text-white shadow-lift sm:px-12 sm:py-20">
          <div className="bg-dots pointer-events-none absolute inset-0 opacity-20" aria-hidden="true" />
          <div className="pointer-events-none absolute -right-20 -top-20 h-80 w-80 rounded-full bg-brand/35 blur-3xl" aria-hidden="true" />
          <div className="pointer-events-none absolute -bottom-24 -left-16 h-80 w-80 rounded-full bg-amber-500/20 blur-3xl" aria-hidden="true" />
          <h2 className="h2 relative !text-white">{t("home.cta.title")}</h2>
          <p className="relative mx-auto mt-4 max-w-xl text-lg text-stone-300">{t("home.cta.sub")}</p>
          <div className="relative mt-9 flex justify-center">
            <DownloadButtons t={t} mode={mode} src="final-cta" align="center" showBetaNote variant="brand" className="[&_a]:shadow-none" />
          </div>
        </div>
      </div>
    </section>
  );
}

export function renderHomeSection(id: string, ctx: Ctx, data: HomeData): ReactNode {
  switch (id) {
    case "hero":
      return <Hero ctx={ctx} data={data} />;
    case "stats":
      return <Stats ctx={ctx} />;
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
