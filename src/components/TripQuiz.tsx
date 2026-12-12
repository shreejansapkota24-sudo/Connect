"use client";

import Link from "next/link";
import { useState } from "react";
import { TRIPS } from "@/data/trips";
import { GUIDES } from "@/data/guides";
import { siteConfig } from "@/config/site";
import { href, pick, type Locale } from "@/lib/i18n";
import { PriceRange } from "./PreferencesProvider";
import { Icon } from "./Icon";

/** 3-step interactive "Plan my trip" quiz matching travellers to itineraries + preview guides. */
export function TripQuiz({ locale }: { locale: Locale }) {
  const isNe = locale === "ne";
  const [step, setStep] = useState(0);
  const [style, setStyle] = useState<"trekking" | "heritage" | "safari" | "adventure">("trekking");
  const [days, setDays] = useState<"short" | "medium" | "long">("medium");
  const [lang, setLang] = useState("English");

  const matchedTrips = TRIPS.filter((t) => {
    const styleOk = t.tripStyle === style;
    const durOk = days === "short" ? t.days <= 3 : days === "medium" ? t.days >= 3 && t.days <= 9 : t.days >= 8;
    return styleOk || durOk;
  }).slice(0, 2);

  const matchedGuides = GUIDES.filter((g) => g.languages.includes(lang) && matchedTrips.some((t) => g.destinations.includes(t.destinationSlug))).slice(0, 2);
  const finalGuides = matchedGuides.length ? matchedGuides : GUIDES.slice(0, 2);

  const styleOptions = [
    { id: "trekking" as const, icon: "mountain", en: "Himalayan Trekking", ne: "हिमाली ट्रेकिङ" },
    { id: "heritage" as const, icon: "globe", en: "Culture & Heritage", ne: "सम्पदा र संस्कृति" },
    { id: "safari" as const, icon: "compass", en: "Wildlife Safari", ne: "जंगल सफारी" },
    { id: "adventure" as const, icon: "sparkles", en: "Lakes & Day Hikes", ne: "ताल र पदयात्रा" },
  ];

  const dayOptions = [
    { id: "short" as const, en: "1 – 3 days", ne: "१ – ३ दिन" },
    { id: "medium" as const, en: "4 – 9 days", ne: "४ – ९ दिन" },
    { id: "long" as const, en: "10+ days", ne: "१०+ दिन" },
  ];

  const langOptions = ["English", "Nepali", "Hindi", "Japanese", "German"];

  return (
    <div className="rounded-4xl border border-stone-200/80 bg-white p-6 shadow-card dark:border-slate-800 dark:bg-[#101C30] sm:p-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="eyebrow">
            <Icon name="sparkles" className="h-3.5 w-3.5" />
            {isNe ? "३ चरणमा यात्रा योजना" : "3-Step Trip Matcher"}
          </span>
          <h3 className="mt-3 text-2xl font-extrabold sm:text-3xl">{isNe ? "मेरो नेपाल यात्रा योजना बनाउनुहोस्" : "Plan my Nepal trip"}</h3>
        </div>
        <span className="rounded-full bg-cream px-3.5 py-1.5 text-xs font-bold text-mountain dark:bg-slate-900 dark:text-slate-200">
          {step < 3 ? `${isNe ? "चरण" : "Step"} ${step + 1} / 3` : isNe ? "सिफारिस तयार" : "Your matches"}
        </span>
      </div>

      {/* Progress dots */}
      <div className="mt-5 grid grid-cols-3 gap-2">
        {[0, 1, 2].map((i) => (
          <div key={i} className={`h-1.5 rounded-full transition-colors ${step >= i ? "bg-brand" : "bg-stone-200 dark:bg-slate-800"}`} />
        ))}
      </div>

      {step === 0 && (
        <div className="mt-6">
          <p className="text-base font-bold">{isNe ? "१. तपाईं कस्तो अनुभव चाहनुहुन्छ?" : "1. What kind of experience are you looking for?"}</p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {styleOptions.map((o) => (
              <button
                key={o.id}
                type="button"
                onClick={() => {
                  setStyle(o.id);
                  setStep(1);
                }}
                className={`flex min-h-[76px] items-center gap-3 rounded-2xl border p-4 text-left font-bold transition ${
                  style === o.id
                    ? "border-brand bg-brand-soft text-brand-deeper dark:bg-brand/20 dark:text-orange-200"
                    : "border-stone-200 bg-cream/60 hover:border-brand/50 dark:border-slate-700 dark:bg-slate-900"
                }`}
              >
                <Icon name={o.icon} className="h-5 w-5 shrink-0 text-brand" />
                <span>{isNe ? o.ne : o.en}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {step === 1 && (
        <div className="mt-6">
          <p className="text-base font-bold">{isNe ? "२. तपाईंसँग कति दिन समय छ?" : "2. How many days do you have?"}</p>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {dayOptions.map((o) => (
              <button
                key={o.id}
                type="button"
                onClick={() => {
                  setDays(o.id);
                  setStep(2);
                }}
                className={`min-h-[60px] rounded-2xl border p-4 font-bold transition ${
                  days === o.id
                    ? "border-brand bg-brand-soft text-brand-deeper dark:bg-brand/20 dark:text-orange-200"
                    : "border-stone-200 bg-cream/60 hover:border-brand/50 dark:border-slate-700 dark:bg-slate-900"
                }`}
              >
                {isNe ? o.ne : o.en}
              </button>
            ))}
          </div>
          <button type="button" onClick={() => setStep(0)} className="mt-4 text-sm font-semibold text-ink-soft hover:text-brand">
            ← {isNe ? "पछाडि" : "Back"}
          </button>
        </div>
      )}

      {step === 2 && (
        <div className="mt-6">
          <p className="text-base font-bold">{isNe ? "३. गाइडले कुन भाषा बोल्नुहोस्?" : "3. Preferred guide language?"}</p>
          <div className="mt-4 flex flex-wrap gap-2.5">
            {langOptions.map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => {
                  setLang(l);
                  setStep(3);
                }}
                className={`min-h-[48px] rounded-full border px-5 py-2 font-bold transition ${
                  lang === l
                    ? "border-brand bg-brand text-white"
                    : "border-stone-200 bg-cream/60 hover:border-brand dark:border-slate-700 dark:bg-slate-900"
                }`}
              >
                {l}
              </button>
            ))}
          </div>
          <button type="button" onClick={() => setStep(1)} className="mt-4 text-sm font-semibold text-ink-soft hover:text-brand">
            ← {isNe ? "पछाडि" : "Back"}
          </button>
        </div>
      )}

      {step === 3 && (
        <div className="mt-6 space-y-6">
          <div className="grid gap-4 md:grid-cols-2">
            {matchedTrips.map((t) => (
              <div key={t.slug} className="rounded-2xl border border-stone-200 bg-cream/60 p-4 dark:border-slate-700 dark:bg-slate-900">
                <p className="text-xs font-bold uppercase tracking-wider text-brand-deeper">
                  {t.days} {isNe ? "दिन" : "days"} · {isNe ? t.difficultyNe : t.difficulty}
                </p>
                <h4 className="mt-1 text-lg font-extrabold">{pick(locale, t.titleEn, t.titleNe)}</h4>
                <p className="mt-1 text-sm text-ink-soft">{pick(locale, t.summaryEn, t.summaryNe)}</p>
                <p className="mt-2 text-sm font-bold text-mountain dark:text-white">
                  <PriceRange minNpr={t.priceMinNpr} maxNpr={t.priceMaxNpr} />
                </p>
              </div>
            ))}
          </div>

          <div>
            <p className="mb-3 text-xs font-bold uppercase tracking-wider text-ink-mute">
              {isNe ? "सुझाव गरिएका गाइड (पूर्वावलोकन)" : "Suggested verified guides (Preview data)"}
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              {finalGuides.map((g) => (
                <Link
                  key={g.slug}
                  href={href(locale, `/guides/${g.slug}`)}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-stone-200 bg-white p-3.5 transition hover:border-brand dark:border-slate-700 dark:bg-slate-900"
                >
                  <div className="flex items-center gap-3">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-full text-xs font-extrabold text-white" style={{ background: g.avatarBg }}>
                      {g.initials}
                    </span>
                    <div>
                      <p className="font-bold">{g.name}</p>
                      <p className="text-xs text-ink-mute">{pick(locale, g.regionLabelEn, g.regionLabelNe)}</p>
                    </div>
                  </div>
                  <Icon name="chevronRight" className="h-4 w-4 text-brand" />
                </Link>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            {siteConfig.legal.whatsappUrl ? (
              <a href={siteConfig.legal.whatsappUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
                <Icon name="chat" className="h-4 w-4" />
                {isNe ? "WhatsApp मा योजना पठाउनुहोस्" : "Ask on WhatsApp"}
              </a>
            ) : (
              <Link href={href(locale, "/contact")} className="btn btn-primary">
                <Icon name="chat" className="h-4 w-4" />
                {isNe ? "यात्रा जिज्ञासा पठाउनुहोस्" : "Send trip enquiry"}
              </Link>
            )}
            <Link href={href(locale, "/trips")} className="btn btn-outline">
              {isNe ? "सबै यात्रा हेर्नुहोस्" : "View all itineraries"}
            </Link>
            <button type="button" onClick={() => setStep(0)} className="ml-auto text-sm font-semibold text-ink-soft hover:text-brand">
              {isNe ? "फेरि सुरु गर्नुहोस्" : "Start over"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
