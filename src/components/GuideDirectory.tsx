"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { GUIDES, type GuideProfile } from "@/data/guides";
import { DESTINATIONS } from "@/data/destinations";
import { href, pick, type Locale } from "@/lib/i18n";
import { CurrencySwitcher, PriceRange } from "./PreferencesProvider";
import { Icon } from "./Icon";

export function GuideCard({ g, locale }: { g: GuideProfile; locale: Locale }) {
  const isNe = locale === "ne";
  return (
    <Link
      href={href(locale, `/guides/${g.slug}`)}
      className="card group flex h-full flex-col overflow-hidden !p-0"
    >
      <div className="relative h-40 overflow-hidden bg-mountain">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={g.photoUrl} alt="" loading="lazy" className="h-full w-full object-cover opacity-80 transition-transform duration-500 group-hover:scale-105" />
        <div className="absolute inset-0 bg-gradient-to-t from-mountain/90 via-mountain/30 to-transparent" />
        <div className="absolute left-4 top-3 flex items-center gap-1.5 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-bold text-mountain shadow-sm">
          <Icon name="verified" className="h-3.5 w-3.5 text-brand" />
          {isNe ? "प्रमाणित (पूर्वावलोकन)" : "Verified (Preview)"}
        </div>
        <div className="absolute bottom-3 left-4 flex items-center gap-3 text-white">
          <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border-2 border-white/80 text-sm font-extrabold text-white shadow-md" style={{ background: g.avatarBg }}>
            {g.initials}
          </span>
          <div>
            <h3 className="text-lg font-extrabold !text-white">{g.name}</h3>
            <p className="text-xs text-white/85">{pick(locale, g.regionLabelEn, g.regionLabelNe)}</p>
          </div>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="inline-flex items-center gap-1 font-bold text-mountain dark:text-white">
            <Icon name="star" className="h-4 w-4 fill-brand text-brand" />
            {g.rating.toFixed(1)} <span className="font-normal text-ink-mute">({g.reviewCount})</span>
          </span>
          <span className="font-bold text-brand-deeper">
            <PriceRange minNpr={g.priceMinNpr} maxNpr={g.priceMaxNpr} />
            <span className="font-normal text-ink-mute">/{isNe ? "दिन" : "day"}</span>
          </span>
        </div>

        <p className="mt-3 line-clamp-2 text-sm text-ink-soft">{pick(locale, g.bioEn, g.bioNe)}</p>

        <div className="mt-4 flex flex-wrap gap-1.5">
          {(isNe ? g.specialitiesNe : g.specialities).slice(0, 3).map((s) => (
            <span key={s} className="rounded-full bg-cream px-2.5 py-1 text-[11px] font-semibold text-mountain dark:bg-slate-800 dark:text-slate-200">
              {s}
            </span>
          ))}
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-stone-100 pt-3 text-xs text-ink-mute dark:border-slate-800">
          <span className="truncate">{g.languages.join(" · ")}</span>
          <span className="shrink-0 font-bold text-brand-deeper group-hover:translate-x-0.5 transition">
            {isNe ? "प्रोफाइल" : "Profile"} →
          </span>
        </div>
      </div>
    </Link>
  );
}

/** Interactive filterable guide directory for /guides. */
export function GuideDirectory({ locale, initialDestination = "" }: { locale: Locale; initialDestination?: string }) {
  const isNe = locale === "ne";
  const [dest, setDest] = useState(initialDestination);
  const [lang, setLang] = useState("");
  const [spec, setSpec] = useState("");
  const [maxPrice, setMaxPrice] = useState(7000);

  const languages = useMemo(() => Array.from(new Set(GUIDES.flatMap((g) => g.languages))).sort(), []);
  const specialities = useMemo(() => Array.from(new Set(GUIDES.flatMap((g) => g.specialities))).sort(), []);

  const filtered = useMemo(
    () =>
      GUIDES.filter(
        (g) =>
          (!dest || g.destinations.includes(dest)) &&
          (!lang || g.languages.includes(lang)) &&
          (!spec || g.specialities.includes(spec)) &&
          g.priceMinNpr <= maxPrice,
      ),
    [dest, lang, spec, maxPrice],
  );

  return (
    <div id="directory" className="scroll-mt-24">
      <h2 className="sr-only">{isNe ? "गाइड निर्देशिका" : "Guide directory"}</h2>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50/80 px-4 py-3 text-xs font-semibold text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-200">
        <span className="flex items-center gap-2">
          <Icon name="info" className="h-4 w-4 shrink-0" />
          {isNe
            ? "पूर्वावलोकन डाटा: यी गाइड प्रोफाइलहरू डेमो उदाहरण हुन्। एप लन्चपछि वास्तविक प्रमाणित गाइडहरू यहाँ देखिनेछन्।"
            : "Preview data: These guide profiles are sample previews for the Connect demo. Live verified guides will appear here at launch."}
        </span>
        <CurrencySwitcher compact />
      </div>

      {/* Filters */}
      <div className="mb-8 grid gap-3 rounded-3xl border border-stone-200/80 bg-white p-4 shadow-card dark:border-slate-800 dark:bg-[#101C30] sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label htmlFor="gf-dest" className="label text-xs">{isNe ? "गन्तव्य" : "Destination"}</label>
          <select id="gf-dest" value={dest} onChange={(e) => setDest(e.target.value)} className="field !py-2.5 text-sm">
            <option value="">{isNe ? "सबै गन्तव्य" : "All destinations"}</option>
            {DESTINATIONS.map((d) => (
              <option key={d.slug} value={d.slug}>
                {pick(locale, d.nameEn, d.nameNe)}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="gf-lang" className="label text-xs">{isNe ? "भाषा" : "Language"}</label>
          <select id="gf-lang" value={lang} onChange={(e) => setLang(e.target.value)} className="field !py-2.5 text-sm">
            <option value="">{isNe ? "सबै भाषा" : "All languages"}</option>
            {languages.map((l) => (
              <option key={l} value={l}>
                {l}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="gf-spec" className="label text-xs">{isNe ? "विशेषज्ञता" : "Speciality"}</label>
          <select id="gf-spec" value={spec} onChange={(e) => setSpec(e.target.value)} className="field !py-2.5 text-sm">
            <option value="">{isNe ? "सबै विशेषज्ञता" : "All specialities"}</option>
            {specialities.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="gf-price" className="label flex justify-between text-xs">
            <span>{isNe ? "अधिकतम दैनिक दर" : "Max daily rate"}</span>
            <span className="text-brand-deeper">NPR {maxPrice.toLocaleString()}</span>
          </label>
          <input id="gf-price" type="range" min={3000} max={7000} step={200} value={maxPrice} onChange={(e) => setMaxPrice(Number(e.target.value))} className="mt-3 w-full accent-[#F25400]" />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-3xl border border-stone-200 bg-cream p-10 text-center dark:border-slate-800 dark:bg-slate-900">
          <p className="font-bold">{isNe ? "तपाईंको फिल्टरसँग मिल्ने गाइड भेटिएन।" : "No preview guides match these filters."}</p>
          <button
            type="button"
            onClick={() => {
              setDest("");
              setLang("");
              setSpec("");
              setMaxPrice(7000);
            }}
            className="btn btn-outline mt-4 text-sm"
          >
            {isNe ? "फिल्टर रिसेट गर्नुहोस्" : "Reset filters"}
          </button>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {filtered.map((g) => (
            <GuideCard key={g.slug} g={g} locale={locale} />
          ))}
        </div>
      )}
    </div>
  );
}
