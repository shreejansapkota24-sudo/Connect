"use client";

import Link from "next/link";
import { Bot, Sparkles } from "lucide-react";
import { href, type Locale } from "@/lib/i18n";
import { Icon } from "./Icon";

/**
 * Highlights Connect's live AI tools directly on the homepage:
 *  1) AI Nepal Trip Planner (/trip-planner)
 *  2) Bilingual Connect AI & Human Support (SupportHub)
 */
export function ConnectAiSpotlight({ locale }: { locale: Locale }) {
  const isNe = locale === "ne";

  return (
    <div className="mt-14 grid gap-6 md:grid-cols-2">
      <div className="flex flex-col rounded-2xl border border-stone-200 bg-white p-6 shadow-card dark:border-slate-800 dark:bg-[#101C30] sm:p-8">
        <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-brand-soft text-brand-deeper dark:bg-brand/15 dark:text-orange-300">
          <Sparkles className="h-5 w-5" aria-hidden="true" />
        </span>
        <span className="mt-4 text-xs font-bold uppercase tracking-wider text-brand-deeper dark:text-orange-300">
          {isNe ? "अहिले नै उपलब्ध" : "Available Now"}
        </span>
        <h3 className="mt-1.5 text-xl font-bold text-mountain dark:text-white sm:text-2xl">
          {isNe ? "AI नेपाल यात्रा योजनाकार" : "AI Nepal Trip Planner"}
        </h3>
        <p className="mt-2.5 flex-1 text-sm leading-relaxed text-ink-soft sm:text-base">
          {isNe
            ? "गन्तव्य, दिन, बजेट, कठिनाइ र भाषा छान्नुहोस्। दिन-प्रतिदिनको मस्यौदा यात्रा तालिका, अनुमति सूची र उपयुक्त स्थानीय गाइड श्रेणी तुरुन्त पाउनुहोस्।"
            : "Pick your destination, days, budget style, difficulty, and preferred language to build a draft day-by-day route matched with the right verified guide specialty."}
        </p>
        <div className="mt-6">
          <Link href={href(locale, "/trip-planner")} className="btn btn-primary text-sm">
            {isNe ? "यात्रा योजना बनाउनुहोस्" : "Plan my Nepal trip"}
            <Icon name="arrow" className="h-4 w-4" />
          </Link>
        </div>
      </div>

      <div className="flex flex-col rounded-2xl border border-stone-200 bg-mountain p-6 text-white shadow-card sm:p-8">
        <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 text-brand-light">
          <Bot className="h-5 w-5" aria-hidden="true" />
        </span>
        <span className="mt-4 text-xs font-bold uppercase tracking-wider text-orange-300">
          {isNe ? "अंग्रेजी र नेपाली" : "English & नेपाली"}
        </span>
        <h3 className="mt-1.5 text-xl font-bold !text-white sm:text-2xl">
          {isNe ? "द्विभाषी Connect AI र मानव सहयोग" : "Multilingual AI & Human Support"}
        </h3>
        <p className="mt-2.5 flex-1 text-sm leading-relaxed text-slate-200 sm:text-base">
          {isNe
            ? "गाइड प्रमाणीकरण, अनुमति, गन्तव्य र एप लन्चबारे तुरुन्त उत्तर पाउनुहोस्, अथवा आवश्यक पर्दा सिधै हाम्रो मानव सहयोग कतारमा जोडिनुहोस्।"
            : "Get instant answers on verification, permits, Nepal destinations, and app launch in English or Nepali, or join our real human support queue anytime."}
        </p>
        <div className="mt-6">
          <button
            type="button"
            onClick={() => window.dispatchEvent(new CustomEvent("connect:open-support"))}
            className="btn btn-white text-sm"
          >
            {isNe ? "Connect AI खोल्नुहोस्" : "Open Connect AI"}
            <Icon name="arrow" className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
