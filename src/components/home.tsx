import Link from "next/link";
import type { ReactNode } from "react";
import { digits, href, pick } from "@/lib/i18n";
import { siteConfig } from "@/config/site";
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
import { AppShowcase } from "./AppShowcase";
import { SwipeCarousel } from "./SwipeCarousel";
import { PaymentMethodsSection } from "./PaymentMethodsSection";
import { LazyExplainerVideo } from "./DynamicHomeExtras";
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
      className="group relative block aspect-[4/5] overflow-hidden rounded-3xl bg-mountain shadow-card transition-all duration-500 hover:-translate-y-1.5 hover:shadow-lift"
    >
      <Photo
        src={d.imageUrl}
        alt={name}
        sizes="(min-width:1024px) 25vw, (min-width:640px) 50vw, 82vw"
        className="transition-transform duration-700 ease-out group-hover:scale-105"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-mountain-deep/85 via-mountain-deep/20 to-transparent" />

      {d.guidesCount > 0 && (
        <span className="absolute right-4 top-4 rounded-full bg-white/95 px-3 py-1 text-xs font-bold text-mountain shadow-sm">
          {digits(locale, d.guidesCount)} {t("home.dest.guides")}
        </span>
      )}

      <div className="absolute inset-x-0 bottom-0 p-5 text-white">
        <h3 className="text-2xl font-extrabold tracking-tight !text-white">{name}</h3>
        {desc && <p className="mt-1.5 line-clamp-2 text-sm leading-snug text-white/85">{desc}</p>}
      </div>
    </Link>
  );
}

function Hero({ ctx }: { ctx: Ctx }) {
  const { t, mode, base, locale } = ctx;
  const isNe = locale === "ne";

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-brand-soft/60 via-white to-white dark:from-[#0E182B] dark:via-[#0B1322] dark:to-[#0B1322]">
      <div className="wrap relative grid items-center gap-10 pb-14 pt-10 sm:gap-12 sm:py-20 lg:grid-cols-12 lg:py-24">
        <div className="lg:col-span-6">
          <span className="eyebrow mb-5">{t("home.hero.badge")}</span>
          <h1 className="h1">{t("home.hero.title")}</h1>
          <p className="lead mt-5 max-w-xl">{t("home.hero.sub")}</p>

          <div className="mt-8">
            <DownloadButtons t={t} locale={locale} mode={mode} src="hero" showBetaNote />
          </div>

          <div className="mt-8 hidden w-fit items-center gap-4 rounded-2xl border border-stone-200/90 bg-white p-3 pr-5 shadow-card dark:border-slate-700 dark:bg-slate-900 md:flex">
            <QrCode url={`${base}/go/user/auto?src=qr`} label={t("common.scan")} size={88} className="!p-1 !shadow-none" />
            <div className="max-w-[185px]">
              <p className="text-xs font-bold uppercase tracking-wider text-brand-deeper">{isNe ? "फोनमा इन्स्टल" : "Install on phone"}</p>
              <p className="mt-1 text-sm font-medium text-ink-soft">{t("common.scan")}</p>
            </div>
          </div>
        </div>

        <div className="relative lg:col-span-6">
          <div className="relative aspect-[4/3] overflow-hidden rounded-4xl bg-mountain shadow-lift sm:aspect-[5/4]">
            <Photo src={t("home.hero.image")} alt={t("home.hero.alt")} priority sizes="(min-width:1024px) 50vw, 100vw" />
          </div>
          <div className="absolute -bottom-4 left-4 flex items-center gap-3 rounded-2xl border border-stone-100 bg-white px-4 py-3 shadow-lift dark:border-slate-700 dark:bg-slate-900 sm:-left-5">
            <IconBubble name="shield" className="!h-10 !w-10" />
            <div>
              <span className="block text-sm font-bold text-mountain dark:text-white">{t("home.safety.1.title")}</span>
              <span className="block text-xs text-ink-mute">{t("home.safety.2.title")}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Stats({ ctx }: { ctx: Ctx }) {
  const { t, locale } = ctx;
  const isNe = locale === "ne";

  if (!siteConfig.stats.showStats) {
    const promises = [
      { i: "shield", title: isNe ? "प्रमाणित स्थानीय गाइड" : "Manually Verified Guides", sub: isNe ? "परिचय र इजाजतपत्र जाँच" : "ID & licence checked by our team" },
      { i: "tag", title: isNe ? "सिधा मूल्य सहमति" : "Direct Fair Pricing", sub: isNe ? "एपमै गाइडसँग मोलमोलाइ" : "Negotiate directly inside the app" },
      { i: "lock", title: isNe ? "एप भित्रै सुरक्षित बुकिङ" : "Book Securely in the App", sub: isNe ? "स्थानीय वालेट र कार्ड" : "Local wallets & international cards" },
    ];
    return (
      <section className="wrap relative z-10 -mt-2 sm:-mt-4">
        <div className="grid gap-6 rounded-3xl bg-mountain p-6 text-white shadow-lift sm:grid-cols-3 sm:divide-x sm:divide-white/10 sm:p-8">
          {promises.map((p) => (
            <div key={p.title} className="flex items-center gap-4 sm:justify-center sm:px-4">
              <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/10 text-brand-light">
                <Icon name={p.i} />
              </span>
              <div>
                <p className="text-sm font-bold text-white">{p.title}</p>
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
    <section className="wrap relative z-10 -mt-2 sm:-mt-4">
      <dl className="grid gap-6 rounded-3xl bg-mountain p-6 text-white shadow-lift sm:grid-cols-3 sm:divide-x sm:divide-white/10 sm:p-8">
        {items.map((s) => (
          <div key={s.l} className="flex items-center gap-4 sm:justify-center sm:px-4">
            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/10 text-brand-light">
              <Icon name={s.i} />
            </span>
            <div>
              <dd className="font-display text-3xl font-extrabold tabular-nums">{digits(locale, s.v)}</dd>
              <dt className="text-sm text-slate-300">{s.l}</dt>
            </div>
          </div>
        ))}
      </dl>
    </section>
  );
}

function ExplainerSection({ ctx }: { ctx: Ctx }) {
  const { locale, base } = ctx;
  const isNe = locale === "ne";
  return (
    <section className="section" id="introducing-connect">
      <div className="wrap">
        <SectionHead
          title={isNe ? "Connect परिचय भिडियो" : "Introducing Connect"}
          sub={
            isNe
              ? "६० सेकेन्डमा यात्रु र गाइड दुवैका लागि Connect कसरी काम गर्छ हेर्नुहोस् (अंग्रेजी र नेपाली अडियोसहित)।"
              : "Watch how Connect works for travellers and local guides in 60 seconds — available in English and Nepali."
          }
        />
        <LazyExplainerVideo locale={locale} />
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "VideoObject",
            name: "Introducing Connect — Nepal's Marketplace for Verified Local Guides",
            description: "60-second narrated walkthrough explaining how travellers and verified local guides use Connect across Nepal.",
            thumbnailUrl: [`${base}${siteConfig.video.en.poster}`],
            uploadDate: "2026-12-12T00:00:00+05:45",
            duration: "PT1M",
            contentUrl: `${base}${siteConfig.video.en.src}`,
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
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {FEATURE_ICONS.map((icon, i) => (
        <Reveal key={icon} delay={i * 40} className="card group">
          <IconBubble name={icon} className="group-hover:bg-brand group-hover:text-white" />
          <h3 className="mt-5 text-lg font-bold">{t(k(`home.feat.${i + 1}.title`))}</h3>
          <p className="mt-2 text-sm leading-relaxed text-ink-soft sm:text-base">{t(k(`home.feat.${i + 1}.text`))}</p>
        </Reveal>
      ))}
    </div>
  );
}

function Features({ ctx }: { ctx: Ctx }) {
  return (
    <section className="section bg-cream/60 dark:bg-[#0E182B]">
      <div className="wrap">
        <SectionHead title={ctx.t("home.feat.title")} sub={ctx.t("home.feat.sub")} />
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
    <section className="section">
      <div className="wrap">
        <SectionHead title={ctx.t("home.how.title")} sub={ctx.t("home.how.sub")} />
        <HowBlock ctx={ctx} />
      </div>
    </section>
  );
}

function Destinations({ ctx, data }: { ctx: Ctx; data: HomeData }) {
  const list = data.destinations.filter((d) => d.featured).slice(0, 4);
  if (!list.length) return null;

  return (
    <section className="section bg-cream/60 dark:bg-[#0E182B]">
      <div className="wrap">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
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
      </div>
    </section>
  );
}

function GuideBanner({ ctx }: { ctx: Ctx }) {
  const { t, mode, locale } = ctx;
  return (
    <section className="section !py-12">
      <div className="wrap">
        <div className="relative grid overflow-hidden rounded-4xl bg-gradient-to-br from-[#D84700] to-[#A83800] text-white shadow-lift lg:grid-cols-2">
          <div className="relative z-10 p-8 sm:p-12">
            <h2 className="h2 !text-white">{t("home.guide.title")}</h2>
            <p className="mt-4 max-w-lg text-lg text-white/90">{t("home.guide.text")}</p>
            <ul className="mt-6 grid gap-3 sm:grid-cols-2">
              {[1, 2, 3, 4].map((n) => (
                <li key={n} className="flex items-center gap-2.5 text-sm font-semibold">
                  <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white text-[#A83800]">
                    <Icon name="check" className="h-3.5 w-3.5" strokeWidth={3} />
                  </span>
                  {t(k(`home.guide.b${n}`))}
                </li>
              ))}
            </ul>
            <div className="mt-8">
              <Link href={`${href(locale, "/guides")}#become-a-guide`} className="btn btn-white">
                {t("home.guide.cta")}
                <Icon name="arrow" className="h-4 w-4" />
              </Link>
            </div>
            <div className="mt-5">
              <DownloadButtons t={t} locale={locale} mode={mode} app="guide" src="guide-banner" variant="onBrand" size="md" />
            </div>
          </div>
          <div className="relative min-h-[260px] lg:min-h-full">
            <Photo src={t("home.guide.image")} alt="" sizes="(min-width:1024px) 50vw, 100vw" />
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
        <Reveal key={icon} delay={i * 40} className="card group">
          <IconBubble name={icon} className="group-hover:bg-brand group-hover:text-white" />
          <h3 className="mt-5 text-lg font-bold">{t(k(`home.safety.${i + 1}.title`))}</h3>
          <p className="mt-2 text-sm leading-relaxed text-ink-soft">{t(k(`home.safety.${i + 1}.text`))}</p>
        </Reveal>
      ))}
    </div>
  );
}

function Safety({ ctx }: { ctx: Ctx }) {
  return (
    <>
      <section className="section bg-brand-soft/50 dark:bg-[#0E182B]">
        <div className="wrap">
          <SectionHead title={ctx.t("home.safety.title")} sub={ctx.t("home.safety.sub")} />
          <SafetyGrid ctx={ctx} />
          <div className="mt-10 text-center">
            <Link href={href(ctx.locale, "/safety")} className="btn btn-outline">
              {ctx.locale === "ne" ? "सुरक्षा र प्रमाणीकरण हेर्नुहोस्" : "Explore safety & verification"} <Icon name="arrow" className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
      <PaymentMethodsSection locale={ctx.locale} />
    </>
  );
}

function Sponsors({ ctx, data }: { ctx: Ctx; data: HomeData }) {
  if (!data.sponsors.length) return null;
  return (
    <section className="border-b border-stone-100 py-12 dark:border-slate-800">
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
    <figure key={x.id} className="card flex h-full flex-col">
      <div className="flex items-center justify-between gap-2">
        <div className="flex gap-0.5 text-brand" role="img" aria-label={`${x.rating} out of 5 stars`}>
          {Array.from({ length: x.rating }).map((_, n) => (
            <Icon key={n} name="star" className="h-4 w-4 fill-current" />
          ))}
        </div>
        <span className="rounded-full bg-stone-100 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-stone-600 dark:bg-slate-800 dark:text-slate-300">
          {locale === "ne" ? "नमुना (बेटा)" : "Sample (beta)"}
        </span>
      </div>
      <blockquote className="mt-4 flex-1 text-base leading-relaxed text-ink">“{pick(locale, x.quoteEn, x.quoteNe)}”</blockquote>
      <figcaption className="mt-6 flex items-center gap-3 border-t border-stone-100 pt-4 dark:border-slate-800">
        <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-mountain text-sm font-extrabold text-white">
          {x.name.slice(0, 1)}
        </span>
        <span>
          <span className="block text-sm font-bold text-mountain dark:text-white">{x.name}</span>
          <span className="text-xs text-ink-mute">{pick(locale, x.roleEn, x.roleNe)}</span>
        </span>
      </figcaption>
    </figure>
  ));

  return <SwipeCarousel label="Sample feedback" desktopCols="md:grid-cols-3" items={cards} />;
}

function Testimonials({ ctx, data }: { ctx: Ctx; data: HomeData }) {
  if (!data.testimonials.length) return null;
  return (
    <section className="section bg-cream/60 dark:bg-[#0E182B]">
      <div className="wrap">
        <SectionHead title={ctx.t("home.testi.title")} />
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
        <details key={i.id} className="group rounded-2xl border border-stone-200/90 bg-white p-5 transition hover:border-brand/35 open:shadow-card dark:border-slate-800 dark:bg-[#101C30]">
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
        <SectionHead title={ctx.t("home.faq.title")} />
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
    <section className="section !pt-4">
      <div className="wrap">
        <div className="relative overflow-hidden rounded-4xl bg-mountain px-6 py-14 text-center text-white shadow-lift sm:px-12 sm:py-20">
          <h2 className="h2 relative !text-white">{t("home.cta.title")}</h2>
          <p className="relative mx-auto mt-4 max-w-xl text-lg text-slate-300">{t("home.cta.sub")}</p>
          <div className="relative mt-8 flex justify-center">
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
      return <Hero ctx={ctx} />;
    case "stats":
      return (
        <>
          <Stats ctx={ctx} />
          <ExplainerSection ctx={ctx} />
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
