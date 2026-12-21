import Link from "next/link";
import type { ReactNode } from "react";
import { digits, href, pick } from "@/lib/i18n";
import { siteConfig } from "@/config/site";
import { GUIDE_SPECIALTIES } from "@/data/guide-specialties";
import { SUPPORT_FAQS } from "@/data/support-faq";
import type { Ctx } from "@/lib/site";
import type { ContentKey } from "@/lib/content-defaults";
import type { DestinationData, FaqCategoryData, SponsorData, TestimonialData } from "@/lib/data";
import { DownloadButtons } from "./DownloadButtons";
import { SmartDownloadButtons } from "./SmartDownloadButtons";
import { QrCode } from "./QrCode";
import { Photo } from "./Photo";
import { Reveal } from "./Reveal";
import { Icon, IconBubble } from "./Icon";
import { SectionHead } from "./PageHero";
import { HowTabs } from "./HowTabs";
import { SponsorMarquee } from "./SponsorMarquee";
import { AppShowcase } from "./AppShowcase";
import { SwipeCarousel } from "./SwipeCarousel";
import { FaqAccordion } from "./FaqAccordion";
import { ConnectAiSpotlight } from "./ConnectAiSpotlight";

export type HomeData = { destinations: DestinationData[]; sponsors: SponsorData[]; testimonials: TestimonialData[]; faqs: FaqCategoryData[] };

const k = (s: string) => s as ContentKey;

export function DestinationCard({ d, ctx }: { d: DestinationData; ctx: Ctx }) {
  const { locale, t } = ctx;
  const name = pick(locale, d.nameEn, d.nameNe);
  const desc = pick(locale, d.descEn, d.descNe);
  const showCount = siteConfig.stats.showStats && d.guidesCount >= 5;

  return (
    <Link
      href={href(locale, `/destinations/${d.slug}`)}
      className="group relative block aspect-[4/5] overflow-hidden rounded-2xl bg-mountain transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lift"
    >
      <Photo
        src={d.imageUrl}
        alt={name}
        sizes="(min-width:1024px) 25vw, (min-width:640px) 50vw, 82vw"
        className="transition-transform duration-500 ease-out group-hover:scale-105"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-mountain-deep/85 via-mountain-deep/20 to-transparent" />

      {showCount && (
        <span className="absolute right-4 top-4 rounded-lg bg-white px-2.5 py-1 text-xs font-semibold text-mountain">
          {digits(locale, d.guidesCount)} {t("home.dest.guides")}
        </span>
      )}

      <div className="absolute inset-x-0 bottom-0 p-5 text-white">
        <h3 className="text-xl font-bold tracking-tight !text-white">{name}</h3>
        {desc && <p className="mt-1.5 line-clamp-2 text-sm leading-snug text-white/90">{desc}</p>}
      </div>
    </Link>
  );
}

function Hero({ ctx }: { ctx: Ctx }) {
  const { t, mode, base, locale } = ctx;
  const isNe = locale === "ne";

  return (
    <section className="border-b border-stone-200 bg-white dark:border-slate-800 dark:bg-[#0B1322]">
      <div className="wrap relative grid items-center gap-10 pb-14 pt-10 sm:gap-12 sm:py-16 lg:grid-cols-12 lg:py-20">
        <div className="lg:col-span-6">
          <span className="eyebrow mb-4">{t("home.hero.badge")}</span>
          <h1 className="h1">{t("home.hero.title")}</h1>
          <p className="lead mt-5 max-w-xl">{t("home.hero.sub")}</p>

          <div className="mt-8">
            <SmartDownloadButtons
              locale={locale}
              app="user"
              src="hero"
              mode={mode}
              launchSecondaryHref="#app-preview"
              launchSecondaryLabel={isNe ? "एप झलक हेर्नुहोस्" : "Preview the app"}
            />
            <p className="mt-3 text-sm font-medium text-ink-mute">
              {isNe
                ? "AI यात्रा योजनाकार र गन्तव्य गाइड अहिले प्रयोग गर्नुहोस्। Android र iOS एपको लन्च सूचीमा जोडिनुहोस्।"
                : "Try our AI Trip Planner and destination guides today. Join the launch list for early mobile app access."}
            </p>
          </div>

          <div className="mt-8 hidden w-fit items-center gap-4 rounded-2xl border border-stone-200 bg-white p-3 pr-5 dark:border-slate-700 dark:bg-slate-900 md:flex">
            <QrCode url={`${base}/go/user/auto?src=qr`} label={t("common.scan")} size={84} className="!p-1 !shadow-none" />
            <div className="max-w-[185px]">
              <p className="text-xs font-bold uppercase tracking-wider text-brand-deeper">{isNe ? "फोनमा इन्स्टल" : "Get on your phone"}</p>
              <p className="mt-1 text-sm font-medium text-ink-soft">{t("common.scan")}</p>
            </div>
          </div>
        </div>

        <div className="relative lg:col-span-6">
          <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-mountain shadow-card sm:aspect-[5/4]">
            <Photo src={t("home.hero.image")} alt={t("home.hero.alt")} priority sizes="(min-width:1024px) 50vw, 100vw" />
          </div>
          <div className="mt-4 inline-flex items-center gap-3 rounded-xl border border-stone-200 bg-white px-4 py-3 shadow-card dark:border-slate-700 dark:bg-slate-900 sm:absolute sm:-bottom-4 sm:left-4 sm:mt-0">
            <IconBubble name="shield" className="!h-10 !w-10" />
            <div>
              <span className="block text-sm font-bold text-mountain dark:text-white">{t("home.safety.1.title")}</span>
              <span className="block text-xs font-medium text-stone-600 dark:text-slate-300">{t("home.safety.2.title")}</span>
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
      { i: "map", title: isNe ? "नेपालका ६ प्रमुख क्षेत्र" : "6 Nepal Regions", sub: isNe ? "काठमाडौँ, पोखरा, चितवन, सगरमाथा, अन्नपूर्ण, लुम्बिनी" : "Dedicated destination & permit guides" },
      { i: "compass", title: isNe ? "५ गाइड विशेषज्ञता" : "5 Guide Specialties", sub: isNe ? "ट्रेकिङ, सम्पदा, शहर, सफारी र पारिवारिक" : "Trekking, cultural, city, safari & family" },
      { i: "shield", title: isNe ? "प्रत्यक्ष प्रमाणीकरण" : "Manual ID & Licence Checks", sub: isNe ? "अंग्रेजी र नेपाली | २४ घण्टा सहयोग" : "English & नेपाली | 24h local support" },
    ];
    return (
      <section className="wrap py-8">
        <div className="grid gap-6 rounded-2xl bg-mountain p-6 text-white sm:grid-cols-3 sm:divide-x sm:divide-white/15 sm:p-8">
          {promises.map((p) => (
            <div key={p.title} className="flex items-center gap-4 sm:justify-center sm:px-4">
              <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/10 text-brand-light">
                <Icon name={p.i} />
              </span>
              <div>
                <p className="text-sm font-bold text-white">{p.title}</p>
                <p className="mt-0.5 text-xs text-slate-200">{p.sub}</p>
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
    <section className="wrap py-8">
      <dl className="grid gap-6 rounded-2xl bg-mountain p-6 text-white sm:grid-cols-3 sm:divide-x sm:divide-white/15 sm:p-8">
        {items.map((s) => (
          <div key={s.l} className="flex items-center gap-4 sm:justify-center sm:px-4">
            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/10 text-brand-light">
              <Icon name={s.i} />
            </span>
            <div>
              <dd className="font-display text-3xl font-extrabold tabular-nums">{digits(locale, s.v)}</dd>
              <dt className="text-sm text-slate-200">{s.l}</dt>
            </div>
          </div>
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
        <Reveal key={icon} delay={i * 40} className="card group">
          <IconBubble name={icon} className="group-hover:bg-brand group-hover:text-white" />
          <h3 className="mt-5 text-lg font-bold">{t(k(`home.feat.${i + 1}.title`))}</h3>
          <p className="mt-2 text-sm leading-relaxed text-ink-soft sm:text-base">{t(k(`home.feat.${i + 1}.text`))}</p>
        </Reveal>
      ))}
    </div>
  );
}

function BookingJourney({ locale }: { locale: Ctx["locale"] }) {
  const isNe = locale === "ne";
  const steps = isNe
    ? [
        { icon: "search", title: "प्रमाणित गाइड खोज्नुहोस्", text: "गन्तव्य, भाषा र रुचिअनुसार स्थानीय गाइड छान्नुहोस्।" },
        { icon: "shield", title: "प्रमाणीकरण चिह्न जाँच्नुहोस्", text: "हाम्रो टोलीले जाँचेको परिचयपत्र र इजाजतपत्र विवरण हेर्नुहोस्।" },
        { icon: "chat", title: "सिधै कुरा र मूल्य सहमति", text: "एपभित्रै च्याट गरी यात्रा योजना र उचित मूल्य तय गर्नुहोस्।" },
        { icon: "check", title: "एपभित्रै बुकिङ पक्का", text: "मिति, मार्ग र नियम स्पष्ट गरी बुकिङ अभिलेख राख्नुहोस्।" },
      ]
    : [
        { icon: "search", title: "Browse verified guides", text: "Filter local guides across Nepal by region, language, and trip focus." },
        { icon: "shield", title: "Check ID and licence badge", text: "Confirm the profile has passed manual team document review." },
        { icon: "chat", title: "Chat and agree a fair price", text: "Discuss your route, pace, and custom rate directly inside chat." },
        { icon: "check", title: "Confirm details in-app", text: "Lock in dates, itinerary, and booking terms inside the mobile app." },
      ];

  return (
    <div className="mt-14 rounded-2xl border border-stone-200 bg-white p-6 dark:border-slate-800 dark:bg-[#101C30] sm:p-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl">
          <span className="eyebrow mb-3">{isNe ? "बुकिङ प्रक्रिया" : "How booking works"}</span>
          <h3 className="text-2xl font-bold tracking-tight sm:text-3xl">
            {isNe ? "चार स्पष्ट चरणमा स्थानीय गाइड बुक गर्नुहोस्" : "From discovery to confirmed trip in four clear steps"}
          </h3>
        </div>
        <Link href={href(locale, "/how-it-works")} className="btn btn-outline text-sm">
          {isNe ? "विस्तृत प्रक्रिया" : "See full walkthrough"}
          <Icon name="arrow" className="h-4 w-4" />
        </Link>
      </div>

      <ol className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map((s, idx) => (
          <li
            key={s.title}
            className="flex flex-col rounded-xl border border-stone-200 bg-cream/60 p-5 dark:border-slate-800 dark:bg-[#0B1322]"
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-brand-soft text-brand-deeper dark:bg-brand/15 dark:text-orange-300">
                <Icon name={s.icon} className="h-5 w-5" />
              </span>
              <span className="text-xs font-bold tracking-wider text-ink-mute">0{idx + 1}</span>
            </div>
            <h4 className="mt-4 text-base font-bold text-mountain dark:text-white">{s.title}</h4>
            <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">{s.text}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}

function Features({ ctx }: { ctx: Ctx }) {
  return (
    <section className="section bg-cream dark:bg-[#0E182B]">
      <div className="wrap">
        <SectionHead title={ctx.t("home.feat.title")} sub={ctx.t("home.feat.sub")} />
        <FeatureGrid ctx={ctx} />
        <ConnectAiSpotlight locale={ctx.locale} />
        <BookingJourney locale={ctx.locale} />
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

function Destinations({ ctx, data }: { ctx: Ctx; data: HomeData }) {
  const list = data.destinations.filter((d) => d.featured).slice(0, 4);
  if (!list.length) return null;

  return (
    <section className="section bg-white dark:bg-[#0B1322]">
      <div className="wrap">
        <Reveal>
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <h2 className="h2">{ctx.t("home.dest.title")}</h2>
              <p className="lead mt-3">{ctx.t("home.dest.sub")}</p>
            </div>
            <Link href={href(ctx.locale, "/destinations")} className="btn btn-outline">
              {ctx.t("common.seeAll")} <Icon name="arrow" className="h-4 w-4" />
            </Link>
          </div>
        </Reveal>
        <SwipeCarousel
          label={ctx.t("home.dest.title")}
          desktopCols="md:grid-cols-2 lg:grid-cols-4"
          items={list.map((d, i) => (
            <Reveal key={d.id} delay={i * 75}>
              <DestinationCard d={d} ctx={ctx} />
            </Reveal>
          ))}
        />

        {/* Indexable Guide Specialty discovery cluster */}
        <div className="mt-10 rounded-2xl border border-stone-200 bg-cream/70 p-5 dark:border-slate-800 dark:bg-[#0E182B] sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm font-bold text-mountain dark:text-white">
              {ctx.locale === "ne" ? "विशेषज्ञता अनुसार गाइड खोज्नुहोस्:" : "Browse guides by specialty:"}
            </p>
            <div className="flex flex-wrap gap-2">
              {GUIDE_SPECIALTIES.map((sp) => (
                <Link
                  key={sp.slug}
                  href={href(ctx.locale, `/guides/specialties/${sp.slug}`)}
                  className="inline-flex min-h-[36px] items-center rounded-xl border border-stone-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-mountain transition hover:border-brand hover:bg-brand-soft hover:text-brand-deeper dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:border-brand"
                >
                  {pick(ctx.locale, sp.shortEn, sp.shortNe)}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function GuideBanner({ ctx }: { ctx: Ctx }) {
  const { t, mode, locale } = ctx;
  return (
    <section className="section !py-12">
      <div className="wrap">
        <div className="relative grid overflow-hidden rounded-2xl bg-[#C94100] text-white lg:grid-cols-2">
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
  const isNe = ctx.locale === "ne";
  return (
    <section className="section bg-cream dark:bg-[#0E182B]">
      <div className="wrap">
        <SectionHead title={ctx.t("home.safety.title")} sub={ctx.t("home.safety.sub")} />
        <SafetyGrid ctx={ctx} />
        <div className="mt-10 grid gap-4 rounded-2xl border border-stone-200 bg-white p-6 dark:border-slate-800 dark:bg-[#101C30] sm:grid-cols-3 sm:p-7">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-brand-deeper dark:text-orange-300">
              {isNe ? "क्षेत्रीय विस्तार" : "Regional Coverage"}
            </p>
            <p className="mt-1 text-base font-bold text-mountain dark:text-white">
              {isNe ? "नेपालका ६ प्रमुख गन्तव्य क्षेत्र" : "6 Featured Regions Across Nepal"}
            </p>
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-brand-deeper dark:text-orange-300">
              {isNe ? "द्विभाषी अनुभव" : "Bilingual Support"}
            </p>
            <p className="mt-1 text-base font-bold text-mountain dark:text-white">
              {isNe ? "अंग्रेजी र नेपाली दुवैमा उपलब्ध" : "English and Nepali Throughout"}
            </p>
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-brand-deeper dark:text-orange-300">
              {isNe ? "स्थानीय सहयोग" : "Kathmandu Team"}
            </p>
            <p className="mt-1 text-base font-bold text-mountain dark:text-white">
              {isNe ? `सामान्य जवाफ समय ${siteConfig.legal.responseTimeNe}` : `Typical reply within ${siteConfig.legal.responseTimeEn}`}
            </p>
          </div>
        </div>
        <div className="mt-10 text-center">
          <Link href={href(ctx.locale, "/safety")} className="btn btn-outline">
            {isNe ? "सुरक्षा र प्रमाणीकरण हेर्नुहोस्" : "Explore safety & verification"} <Icon name="arrow" className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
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
  const realItems = items.filter((x) => !/^sample/i.test(x.name.trim()) && !/replace this/i.test(x.quoteEn));
  if (!realItems.length) return null;

  const cards = realItems.slice(0, 6).map((x) => (
    <figure key={x.id} className="card flex h-full flex-col">
      <div className="flex gap-0.5 text-brand" role="img" aria-label={`${x.rating} out of 5 stars`}>
        {Array.from({ length: x.rating }).map((_, n) => (
          <Icon key={n} name="star" className="h-4 w-4 fill-current" />
        ))}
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

  return <SwipeCarousel label="Traveller feedback" desktopCols="md:grid-cols-3" items={cards} />;
}

function Testimonials({ ctx, data }: { ctx: Ctx; data: HomeData }) {
  // Hide placeholder/sample beta testimonials until real verified reviews exist.
  const realItems = data.testimonials.filter((x) => !/^sample/i.test(x.name.trim()) && !/replace this/i.test(x.quoteEn));
  if (!realItems.length) return null;
  return (
    <section className="section bg-cream dark:bg-[#0E182B]">
      <div className="wrap">
        <SectionHead title={ctx.t("home.testi.title")} />
        <TestimonialGrid ctx={ctx} items={realItems} />
      </div>
    </section>
  );
}

export function FaqList({ ctx, items }: { ctx: Ctx; items: { id: string; q: string; a: string }[] }) {
  void ctx;
  return <FaqAccordion items={items} />;
}

export const HOME_FAQ_IDS = ["gs-1", "g-1", "tr-1", "b-2", "s-3", "d-1"] as const;

function Faq({ ctx, data }: { ctx: Ctx; data: HomeData }) {
  void data;
  const { locale } = ctx;
  const featured = HOME_FAQ_IDS.map((id) => SUPPORT_FAQS.find((f) => f.id === id)).filter((f): f is NonNullable<typeof f> => Boolean(f));
  if (!featured.length) return null;
  return (
    <section className="section">
      <div className="wrap max-w-3xl">
        <SectionHead title={ctx.t("home.faq.title")} />
        <FaqList
          ctx={ctx}
          items={featured.map((f) => ({
            id: f.id,
            q: pick(locale, f.qEn, f.qNe),
            a: pick(locale, f.aEn, f.aNe),
          }))}
        />
        <div className="mt-9 text-center">
          <Link href={href(locale, "/help")} className="btn btn-outline">
            {locale === "ne" ? `सबै ${SUPPORT_FAQS.length} प्रश्न हेर्नुहोस्` : `View all ${SUPPORT_FAQS.length} FAQs`} <Icon name="arrow" className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}

export function FinalCta({ ctx }: { ctx: Ctx }) {
  const { t, mode, locale } = ctx;
  const isNe = locale === "ne";
  return (
    <section className="section !pt-4">
      <div className="wrap">
        <div className="relative overflow-hidden rounded-2xl bg-mountain px-6 py-14 text-center text-white sm:px-12 sm:py-16">
          <h2 className="h2 relative !text-white">{t("home.cta.title")}</h2>
          <p className="relative mx-auto mt-4 max-w-xl text-base text-slate-200 sm:text-lg">{t("home.cta.sub")}</p>
          <div className="relative mt-8 flex justify-center">
            <SmartDownloadButtons
              locale={locale}
              app="user"
              src="final-cta"
              mode={mode}
              align="center"
              variant="brand"
              launchSecondaryHref="/how-it-works"
              launchSecondaryLabel={isNe ? "कसरी चल्छ हेर्नुहोस्" : "See how it works"}
            />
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
      return <Reveal><Stats ctx={ctx} /></Reveal>;
    case "features":
      return <Reveal><Features ctx={ctx} /></Reveal>;
    case "how":
      return null;
    case "destinations":
      return <Destinations ctx={ctx} data={data} />;
    case "guide":
      return <Reveal><GuideBanner ctx={ctx} /></Reveal>;
    case "safety":
      return <Reveal><Safety ctx={ctx} /></Reveal>;
    case "sponsors":
      return <Sponsors ctx={ctx} data={data} />;
    case "testimonials":
      return <Reveal><Testimonials ctx={ctx} data={data} /></Reveal>;
    case "faq":
      return <Reveal><Faq ctx={ctx} data={data} /></Reveal>;
    case "cta":
      return <Reveal><FinalCta ctx={ctx} /></Reveal>;
    default:
      return null;
  }
}
