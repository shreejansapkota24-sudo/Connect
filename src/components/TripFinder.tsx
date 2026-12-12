"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { href, type Locale } from "@/lib/i18n";
import { Icon } from "./Icon";

type DestOption = { slug: string; name: string; guidesCount: number };

/** Glass-style interactive Nepal Trip Quick-Finder bar (no stray characters, clear button label). */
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

  function onExplore(e: React.FormEvent) {
    e.preventDefault();
    router.push(`${href(locale, "/guides")}?destination=${encodeURIComponent(region)}#directory`);
  }

  return (
    <form
      onSubmit={onExplore}
      aria-label={isNe ? "नेपाल यात्रा खोज" : "Find a local guide in Nepal"}
      className="grid items-center gap-3 rounded-3xl border border-stone-200/90 bg-white/90 p-3 shadow-card backdrop-blur-md dark:border-slate-800 dark:bg-[#101C30]/90 sm:grid-cols-2 lg:grid-cols-[1.2fr_1.2fr_0.9fr_auto]"
    >
      <div className="flex items-center gap-3 rounded-2xl bg-cream px-4 py-2.5 dark:bg-slate-900">
        <Icon name="map" className="h-4 w-4 shrink-0 text-brand" />
        <div className="min-w-0 flex-1">
          <label htmlFor="tf-region" className="block text-[11px] font-bold uppercase tracking-wider text-ink-mute">
            {isNe ? "गन्तव्य" : "Destination"}
          </label>
          <select
            id="tf-region"
            value={region}
            onChange={(e) => setRegion(e.target.value)}
            className="w-full bg-transparent text-base font-bold text-mountain focus:outline-none dark:text-white"
          >
            {destinations.map((d) => (
              <option key={d.slug} value={d.slug} className="text-stone-900">
                {d.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex items-center gap-3 rounded-2xl bg-cream px-4 py-2.5 dark:bg-slate-900">
        <Icon name="compass" className="h-4 w-4 shrink-0 text-brand" />
        <div className="min-w-0 flex-1">
          <label htmlFor="tf-style" className="block text-[11px] font-bold uppercase tracking-wider text-ink-mute">
            {isNe ? "यात्रा प्रकार" : "Experience"}
          </label>
          <select
            id="tf-style"
            value={style}
            onChange={(e) => setStyle(e.target.value)}
            className="w-full bg-transparent text-base font-bold text-mountain focus:outline-none dark:text-white"
          >
            {styles.map((s) => (
              <option key={s.id} value={s.id} className="text-stone-900">
                {s.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex items-center gap-3 rounded-2xl bg-cream px-4 py-2.5 dark:bg-slate-900">
        <Icon name="globe" className="h-4 w-4 shrink-0 text-brand" />
        <div className="min-w-0 flex-1">
          <label htmlFor="tf-lang" className="block text-[11px] font-bold uppercase tracking-wider text-ink-mute">
            {isNe ? "गाइड भाषा" : "Guide language"}
          </label>
          <select
            id="tf-lang"
            value={lang}
            onChange={(e) => setLang(e.target.value)}
            className="w-full bg-transparent text-base font-bold text-mountain focus:outline-none dark:text-white"
          >
            <option value="en" className="text-stone-900">English</option>
            <option value="ne" className="text-stone-900">नेपाली (Nepali)</option>
            <option value="both" className="text-stone-900">{isNe ? "दुवै (EN + नेपाली)" : "Bilingual (EN / NE)"}</option>
          </select>
        </div>
      </div>

      <button type="submit" className="btn btn-primary h-full min-h-[52px] !rounded-2xl !px-6 text-sm">
        <Icon name="search" className="h-4 w-4" />
        <span>{isNe ? "गाइड खोज्नुहोस्" : "Find Guides"}</span>
      </button>
    </form>
  );
}
