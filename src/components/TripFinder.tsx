"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { href, type Locale } from "@/lib/i18n";
import { Icon } from "./Icon";

type DestOption = { slug: string; name: string; guidesCount: number };

/** Interactive Nepal Trip Quick-Finder bar placed below the Hero. */
export function TripFinder({ locale, destinations }: { locale: Locale; destinations: DestOption[] }) {
  const router = useRouter();
  const isNe = locale === "ne";
  const [region, setRegion] = useState(destinations[0]?.slug || "kathmandu");
  const [style, setStyle] = useState("trekking");
  const [lang, setLang] = useState("en");

  const styles = isNe
    ? [
        { id: "trekking", label: "हिमाली ट्रेकिङ" },
        { id: "heritage", label: "सम्पदा र संस्कृति" },
        { id: "safari", label: "जंगल सफारी" },
        { id: "city", label: "शहर र खाना यात्रा" },
      ]
    : [
        { id: "trekking", label: "Himalayan Trekking" },
        { id: "heritage", label: "Heritage & Culture" },
        { id: "safari", label: "Wildlife Safari" },
        { id: "city", label: "City & Local Food" },
      ];

  const selected = destinations.find((d) => d.slug === region);

  function onExplore(e: React.FormEvent) {
    e.preventDefault();
    router.push(`${href(locale, "/destinations")}#${region}`);
  }

  return (
    <form
      onSubmit={onExplore}
      aria-label={isNe ? "नेपाल यात्रा खोज" : "Find a local guide in Nepal"}
      className="grid items-center gap-3 rounded-3xl border border-stone-200/90 bg-white p-3 shadow-card sm:grid-cols-2 lg:grid-cols-[1.2fr_1.2fr_0.9fr_auto]"
    >
      <div className="flex items-center gap-3 rounded-2xl bg-stone-50 px-4 py-2.5">
        <Icon name="map" className="h-4 w-4 shrink-0 text-brand" />
        <div className="min-w-0 flex-1">
          <label htmlFor="tf-region" className="block text-[11px] font-bold uppercase tracking-wider text-stone-400">
            {isNe ? "गन्तव्य" : "Destination"}
          </label>
          <select
            id="tf-region"
            value={region}
            onChange={(e) => setRegion(e.target.value)}
            className="w-full bg-transparent text-sm font-bold text-stone-900 focus:outline-none"
          >
            {destinations.map((d) => (
              <option key={d.slug} value={d.slug}>
                {d.name}
                {d.guidesCount > 0 ? ` (${d.guidesCount})` : ""}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex items-center gap-3 rounded-2xl bg-stone-50 px-4 py-2.5">
        <Icon name="compass" className="h-4 w-4 shrink-0 text-brand" />
        <div className="min-w-0 flex-1">
          <label htmlFor="tf-style" className="block text-[11px] font-bold uppercase tracking-wider text-stone-400">
            {isNe ? "यात्रा प्रकार" : "Experience"}
          </label>
          <select
            id="tf-style"
            value={style}
            onChange={(e) => setStyle(e.target.value)}
            className="w-full bg-transparent text-sm font-bold text-stone-900 focus:outline-none"
          >
            {styles.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex items-center gap-3 rounded-2xl bg-stone-50 px-4 py-2.5">
        <Icon name="globe" className="h-4 w-4 shrink-0 text-brand" />
        <div className="min-w-0 flex-1">
          <label htmlFor="tf-lang" className="block text-[11px] font-bold uppercase tracking-wider text-stone-400">
            {isNe ? "गाइड भाषा" : "Guide language"}
          </label>
          <select
            id="tf-lang"
            value={lang}
            onChange={(e) => setLang(e.target.value)}
            className="w-full bg-transparent text-sm font-bold text-stone-900 focus:outline-none"
          >
            <option value="en">English</option>
            <option value="ne">नेपाली (Nepali)</option>
            <option value="both">{isNe ? "दुवै (EN + नेपाली)" : "Bilingual (EN / NE)"}</option>
          </select>
        </div>
      </div>

      <button type="submit" className="btn btn-primary h-full min-h-[52px] !rounded-2xl !px-6 text-sm">
        <Icon name="search" className="h-4 w-4" />
        <span>
          {isNe ? "गन्तव्य हेर्नुहोस्" : "Explore"}
          {selected && selected.guidesCount > 0 ? ` (${selected.guidesCount})` : ""}
        </span>
      </button>
    </form>
  );
}
