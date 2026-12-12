"use client";

import Link from "next/link";
import { useState } from "react";
import { getDestinationsWithCounts } from "@/data/destinations";
import { digits, href, pick, type Locale } from "@/lib/i18n";
import { Icon } from "./Icon";

/** Lightweight inline SVG map of Nepal with clickable destination pins and guide counts (zero external map libraries). */
export function NepalMap({ locale }: { locale: Locale }) {
  const isNe = locale === "ne";
  const dests = getDestinationsWithCounts();
  const [activeSlug, setActiveSlug] = useState(dests[0].slug);
  const current = dests.find((d) => d.slug === activeSlug) ?? dests[0];

  return (
    <div className="grid items-center gap-6 rounded-4xl border border-stone-200/80 bg-white p-5 shadow-card dark:border-slate-800 dark:bg-[#101C30] sm:p-8 lg:grid-cols-12">
      <div className="lg:col-span-7">
        <div className="relative overflow-hidden rounded-3xl bg-cream p-4 dark:bg-[#0B1322]">
          <svg viewBox="0 0 600 280" className="h-auto w-full" role="img" aria-label={isNe ? "नेपालका गन्तव्यहरूको नक्सा" : "Interactive map of Nepal destinations"}>
            {/* Stylized outline of Nepal */}
            <path
              d="M42 94 L92 62 L152 72 L212 88 L268 94 L334 118 L398 118 L466 132 L542 154 L560 198 L516 232 L442 230 L370 226 L304 218 L242 222 L178 198 L112 164 L54 136 Z"
              className="fill-mountain/10 stroke-mountain/35 dark:fill-brand/15 dark:stroke-brand/45"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            {/* Himalayan ridge accent */}
            <path
              d="M96 86 L142 74 L196 98 L256 96 L312 122 L384 120 L446 136 L516 156"
              fill="none"
              stroke="#F25400"
              strokeWidth="1.5"
              strokeDasharray="4 4"
              opacity="0.55"
            />

            {dests.map((d) => {
              const selected = d.slug === activeSlug;
              return (
                <g
                  key={d.slug}
                  transform={`translate(${d.mapX}, ${d.mapY})`}
                  onClick={() => setActiveSlug(d.slug)}
                  role="button"
                  tabIndex={0}
                  aria-label={pick(locale, d.nameEn, d.nameNe)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setActiveSlug(d.slug);
                    }
                  }}
                  className="cursor-pointer focus:outline-none"
                >
                  {selected && <circle r="18" fill="#F25400" opacity="0.22" />}
                  <circle r={selected ? 10 : 7} fill={selected ? "#F25400" : "#0F223D"} stroke="#FFFFFF" strokeWidth="2.5" />
                  <text
                    y={selected ? -16 : -12}
                    textAnchor="middle"
                    className={`text-[11px] font-bold ${selected ? "fill-brand-deeper dark:fill-orange-300" : "fill-stone-700 dark:fill-slate-300"}`}
                  >
                    {pick(locale, d.nameEn, d.nameNe)}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Accessible destination pill buttons for mobile touch */}
        <div className="mt-4 flex flex-wrap gap-2">
          {dests.map((d) => (
            <button
              key={d.slug}
              type="button"
              onClick={() => setActiveSlug(d.slug)}
              className={`min-h-[40px] rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                d.slug === activeSlug
                  ? "bg-[#C94100] text-white shadow-sm"
                  : "border border-stone-200 bg-stone-50 text-stone-700 hover:border-brand dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
              }`}
            >
              {pick(locale, d.nameEn, d.nameNe)} ({digits(locale, d.guidesCount)})
            </button>
          ))}
        </div>
      </div>

      {/* Selected region card */}
      <div className="lg:col-span-5">
        <span className="eyebrow">
          <Icon name="map" className="h-3.5 w-3.5" />
          {isNe ? "चयन गरिएको क्षेत्र" : "Selected region"}
        </span>
        <h3 className="mt-3 text-2xl font-extrabold">{pick(locale, current.nameEn, current.nameNe)}</h3>
        <p className="mt-2 text-sm leading-relaxed text-ink-soft">{pick(locale, current.descEn, current.descNe)}</p>

        <dl className="mt-5 grid grid-cols-2 gap-3 text-xs">
          <div className="rounded-2xl bg-cream p-3 dark:bg-slate-900">
            <dt className="font-semibold text-ink-mute">{isNe ? "उत्तम मौसम" : "Best season"}</dt>
            <dd className="mt-0.5 font-bold text-mountain dark:text-white">{pick(locale, current.bestSeasonEn, current.bestSeasonNe)}</dd>
          </div>
          <div className="rounded-2xl bg-cream p-3 dark:bg-slate-900">
            <dt className="font-semibold text-ink-mute">{isNe ? "उचाइ / तापक्रम" : "Altitude · Temp"}</dt>
            <dd className="mt-0.5 font-bold text-mountain dark:text-white">
              {current.altitude} · {current.tempRange}
            </dd>
          </div>
        </dl>

        <p className="mt-4 text-xs font-bold text-[#A83800] dark:text-orange-300">
          {digits(locale, current.guidesCount)} {isNe ? "पूर्वावलोकन गाइड उपलब्ध" : "preview guides listed in this region"}
        </p>

        <div className="mt-5 flex flex-wrap gap-2.5">
          <Link href={`${href(locale, "/guides")}?destination=${current.slug}#directory`} className="btn btn-primary !px-5 !py-2.5 text-sm">
            {isNe ? "गाइड हेर्नुहोस्" : "View guides"}
            <Icon name="arrow" className="h-4 w-4" />
          </Link>
          <Link href={`${href(locale, "/destinations")}#${current.slug}`} className="btn btn-outline !px-5 !py-2.5 text-sm">
            {isNe ? "क्षेत्र विवरण" : "Region guide"}
          </Link>
        </div>
      </div>
    </div>
  );
}
