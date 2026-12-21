"use client";

import Link from "next/link";
import { useState } from "react";
import { Calendar, Compass, Loader2, Shield, Sparkles } from "lucide-react";
import { href, type Locale } from "@/lib/i18n";
import { Icon } from "./Icon";

type PlannerDay = { day: number; title: string; summary: string; pace: string };
type PlannerResult = {
  title: string;
  summary: string;
  destinationSlug: string;
  recommendedSpecialtySlug: string;
  recommendedSpecialtyName: string;
  bestSeason: string;
  permits: string[];
  safetyTips: string[];
  days: PlannerDay[];
  guideMatchNote: string;
  source: "ai" | "grounded-engine";
};

export function AiTripPlanner({ locale }: { locale: Locale }) {
  const isNe = locale === "ne";

  const [destination, setDestination] = useState("kathmandu-pokhara");
  const [days, setDays] = useState(5);
  const [budget, setBudget] = useState<"budget" | "standard" | "comfort">("standard");
  const [difficulty, setDifficulty] = useState<"easy" | "moderate" | "challenging">("easy");
  const [language, setLanguage] = useState("English");
  const [groupType, setGroupType] = useState<"solo" | "couple" | "family" | "group">("couple");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<PlannerResult | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/trip-planner", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ destination, days, budget, difficulty, language, groupType, locale }),
      });
      if (!res.ok) throw new Error("Failed");
      const json = (await res.json()) as PlannerResult;
      setResult(json);
    } catch {
      setError(
        isNe
          ? "अहिले यात्रा तालिका तयार गर्न सकिएन। कृपया फेरि प्रयास गर्नुहोस्।"
          : "Could not build the draft itinerary right now. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      {/* Input form */}
      <form
        onSubmit={onSubmit}
        className="card space-y-5 !p-6 hover:!translate-y-0 sm:!p-8 lg:col-span-5"
        aria-label={isNe ? "AI यात्रा योजना फारम" : "AI trip planner preferences"}
      >
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-brand-soft text-brand-deeper dark:bg-brand/15 dark:text-orange-300">
            <Sparkles className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-lg font-bold text-mountain dark:text-white">
              {isNe ? "आफ्नो यात्रा प्राथमिकता छान्नुहोस्" : "Tell us about your trip"}
            </h2>
            <p className="text-xs text-ink-mute">
              {isNe ? "तुरुन्त दिन-प्रतिदिनको मस्यौदा र उपयुक्त गाइड सुझाव पाउनुहोस्।" : "Get a draft day-by-day route and matching guide specialty."}
            </p>
          </div>
        </div>

        <div>
          <label htmlFor="tp-dest" className="label">
            {isNe ? "गन्तव्य" : "Destination"}
          </label>
          <select id="tp-dest" value={destination} onChange={(e) => setDestination(e.target.value)} className="field">
            <option value="kathmandu-pokhara">{isNe ? "काठमाडौँ र पोखरा" : "Kathmandu + Pokhara"}</option>
            <option value="kathmandu">{isNe ? "काठमाडौँ उपत्यका" : "Kathmandu Valley"}</option>
            <option value="pokhara">{isNe ? "पोखरा" : "Pokhara"}</option>
            <option value="chitwan">{isNe ? "चितवन राष्ट्रिय निकुञ्ज" : "Chitwan National Park"}</option>
            <option value="everest-region">{isNe ? "सगरमाथा क्षेत्र (खुम्बु)" : "Everest Region (Khumbu)"}</option>
            <option value="annapurna">{isNe ? "अन्नपूर्ण क्षेत्र" : "Annapurna Region"}</option>
            <option value="lumbini">{isNe ? "लुम्बिनी" : "Lumbini"}</option>
          </select>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="tp-days" className="label">
              {isNe ? "यात्रा अवधि (दिन)" : "Trip length (days)"}
            </label>
            <input
              id="tp-days"
              type="number"
              min={1}
              max={14}
              value={days}
              onChange={(e) => setDays(Math.max(1, Math.min(14, Number(e.target.value) || 1)))}
              className="field"
            />
          </div>
          <div>
            <label htmlFor="tp-lang" className="label">
              {isNe ? "गाइडको भाषा" : "Preferred language"}
            </label>
            <select id="tp-lang" value={language} onChange={(e) => setLanguage(e.target.value)} className="field">
              <option value="English">English</option>
              <option value="Nepali">Nepali (नेपाली)</option>
              <option value="Hindi">Hindi</option>
              <option value="Sherpa">Sherpa</option>
              <option value="Newari">Newari</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="tp-diff" className="label">
              {isNe ? "कठिनाइ स्तर" : "Difficulty"}
            </label>
            <select id="tp-diff" value={difficulty} onChange={(e) => setDifficulty(e.target.value as typeof difficulty)} className="field">
              <option value="easy">{isNe ? "सजिलो" : "Easy"}</option>
              <option value="moderate">{isNe ? "मध्यम" : "Moderate"}</option>
              <option value="challenging">{isNe ? "कठिन" : "Challenging"}</option>
            </select>
          </div>
          <div>
            <label htmlFor="tp-budget" className="label">
              {isNe ? "बजेट शैली" : "Budget style"}
            </label>
            <select id="tp-budget" value={budget} onChange={(e) => setBudget(e.target.value as typeof budget)} className="field">
              <option value="budget">{isNe ? "मितव्ययी" : "Budget"}</option>
              <option value="standard">{isNe ? "सामान्य" : "Standard"}</option>
              <option value="comfort">{isNe ? "सुविधाजनक" : "Comfort"}</option>
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="tp-group" className="label">
            {isNe ? "समूह प्रकार" : "Group type"}
          </label>
          <select id="tp-group" value={groupType} onChange={(e) => setGroupType(e.target.value as typeof groupType)} className="field">
            <option value="solo">{isNe ? "एकल यात्रु" : "Solo traveller"}</option>
            <option value="couple">{isNe ? "जोडी" : "Couple"}</option>
            <option value="family">{isNe ? "परिवार" : "Family"}</option>
            <option value="group">{isNe ? "सानो समूह" : "Small group"}</option>
          </select>
        </div>

        <button type="submit" disabled={loading} className="btn btn-primary w-full">
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              {isNe ? "योजना तयार हुँदैछ..." : "Building draft itinerary..."}
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4" />
              {isNe ? "यात्रा योजना बनाउनुहोस्" : "Generate draft itinerary"}
            </>
          )}
        </button>

        {error && <p className="text-xs font-medium text-red-600">{error}</p>}
      </form>

      {/* Output panel */}
      <div className="lg:col-span-7">
        {!result ? (
          <div className="flex h-full min-h-[380px] flex-col items-center justify-center rounded-2xl border border-dashed border-stone-300 bg-cream/60 p-8 text-center dark:border-slate-700 dark:bg-[#0E182B]">
            <Compass className="h-12 w-12 text-brand" aria-hidden="true" />
            <h3 className="mt-4 text-xl font-bold text-mountain dark:text-white">
              {isNe ? "तपाईंको व्यक्तिगत यात्रा मस्यौदा यहाँ देखिनेछ" : "Your tailored Nepal draft itinerary appears here"}
            </h3>
            <p className="mt-2 max-w-md text-sm text-ink-soft">
              {isNe
                ? "गन्तव्य, दिन र भाषा छानेर बटन थिच्नुहोस्। अनुमति, सुरक्षा सुझाव र उपयुक्त गाइड श्रेणीसहितको योजना तयार हुन्छ।"
                : "Choose your destination, trip length, and pace to receive a day-by-day draft with permits, safety reminders, and the best matching guide specialty."}
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-card dark:border-slate-800 dark:bg-[#101C30]">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <span className="eyebrow">
                    <Sparkles className="h-3.5 w-3.5" />
                    {result.source === "ai"
                      ? isNe
                        ? "AI द्वारा तयार मस्यौदा"
                        : "AI-Assisted Draft Plan"
                      : isNe
                        ? "Connect मार्गनिर्देशित मस्यौदा"
                        : "Draft Nepal Itinerary"}
                  </span>
                  <h2 className="mt-3 text-2xl font-bold text-mountain dark:text-white">{result.title}</h2>
                  <p className="mt-2 text-sm leading-relaxed text-ink-soft">{result.summary}</p>
                </div>
              </div>

              <div className="mt-5 grid gap-3 rounded-xl bg-cream p-4 text-xs dark:bg-slate-900 sm:grid-cols-2">
                <div>
                  <p className="font-semibold text-ink-mute">{isNe ? "उत्तम मौसम" : "Best season"}</p>
                  <p className="mt-0.5 font-bold text-mountain dark:text-white">{result.bestSeason}</p>
                </div>
                <div>
                  <p className="font-semibold text-ink-mute">{isNe ? "सिफारिस गरिएको गाइड प्रकार" : "Best guide match"}</p>
                  <Link
                    href={href(locale, `/guides/specialties/${result.recommendedSpecialtySlug}`)}
                    className="mt-0.5 inline-flex items-center gap-1 font-bold text-brand-deeper hover:underline dark:text-orange-300"
                  >
                    {result.recommendedSpecialtyName}
                    <Icon name="arrow" className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>

              <ol className="mt-6 space-y-3">
                {result.days.map((d) => (
                  <li key={d.day} className="rounded-xl border border-stone-200 p-4 dark:border-slate-800">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-2 text-sm font-bold text-mountain dark:text-white">
                        <Calendar className="h-4 w-4 text-brand" aria-hidden="true" />
                        {isNe ? `दिन ${d.day}` : `Day ${d.day}`}: {d.title}
                      </span>
                      <span className="rounded-md bg-brand-soft px-2 py-0.5 text-[11px] font-semibold text-brand-deeper dark:bg-brand/15 dark:text-orange-300">
                        {d.pace}
                      </span>
                    </div>
                    <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">{d.summary}</p>
                  </li>
                ))}
              </ol>

              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-stone-200 p-4 dark:border-slate-800">
                  <h3 className="text-sm font-bold text-mountain dark:text-white">
                    {isNe ? "आवश्यक अनुमतिहरू" : "Permits checklist"}
                  </h3>
                  <ul className="mt-2 space-y-1.5 text-xs text-ink-soft">
                    {result.permits.map((p) => (
                      <li key={p} className="flex items-start gap-2">
                        <Icon name="check" className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand" />
                        <span>{p}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl border border-stone-200 p-4 dark:border-slate-800">
                  <h3 className="flex items-center gap-1.5 text-sm font-bold text-mountain dark:text-white">
                    <Shield className="h-4 w-4 text-brand" aria-hidden="true" />
                    {isNe ? "सुरक्षा सुझाव" : "Safety notes"}
                  </h3>
                  <ul className="mt-2 space-y-1.5 text-xs text-ink-soft">
                    {result.safetyTips.map((s) => (
                      <li key={s} className="flex items-start gap-2">
                        <Icon name="check" className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand" />
                        <span>{s}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="mt-6 rounded-xl bg-mountain p-5 text-white">
                <p className="text-sm leading-relaxed text-slate-200">{result.guideMatchNote}</p>
                <div className="mt-4 flex flex-wrap gap-3">
                  <Link href={href(locale, `/destinations/${result.destinationSlug}`)} className="btn btn-white text-xs sm:text-sm">
                    {isNe ? "गन्तव्य गाइड पढ्नुहोस्" : "Read destination guide"}
                  </Link>
                  <button
                    type="button"
                    onClick={() => window.dispatchEvent(new CustomEvent("connect:open-support"))}
                    className="btn border border-white/30 bg-white/10 text-xs text-white hover:bg-white/20 sm:text-sm"
                  >
                    {isNe ? "Connect AI सँग सोध्नुहोस्" : "Ask Connect AI"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
