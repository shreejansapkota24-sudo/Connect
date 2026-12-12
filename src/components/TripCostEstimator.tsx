"use client";

import { useState } from "react";
import type { Locale } from "@/lib/i18n";
import { CurrencySwitcher, PriceRange } from "./PreferencesProvider";
import { Icon } from "./Icon";

/** Interactive Trip Cost Estimator (days, group size, season) with live NPR/USD/EUR conversion. */
export function TripCostEstimator({ locale }: { locale: Locale }) {
  const isNe = locale === "ne";
  const [days, setDays] = useState(5);
  const [group, setGroup] = useState(2);
  const [season, setSeason] = useState<"peak" | "shoulder" | "off">("peak");

  const seasonFactor = season === "peak" ? 1.1 : season === "shoulder" ? 1.0 : 0.9;
  const guideDailyMin = 3500;
  const guideDailyMax = 5500;
  // Shared guide cost per person decreases with larger group, plus estimated permits & basic teahouse/food per person
  const totalMin = Math.round(((guideDailyMin * days) + group * (2800 * days + 4000)) * seasonFactor);
  const totalMax = Math.round(((guideDailyMax * days) + group * (4200 * days + 6500)) * seasonFactor);
  const perPersonMin = Math.round(totalMin / group);
  const perPersonMax = Math.round(totalMax / group);

  return (
    <div className="rounded-4xl border border-stone-200/80 bg-white p-6 shadow-card dark:border-slate-800 dark:bg-[#101C30] sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="eyebrow">
            <Icon name="card" className="h-3.5 w-3.5" />
            {isNe ? "खर्च अनुमानक" : "Trip Cost Estimator"}
          </span>
          <h2 className="mt-3 text-2xl font-extrabold">{isNe ? "आफ्नो नेपाल यात्राको अनुमानित खर्च हेर्नुहोस्" : "Estimate your Nepal trip budget"}</h2>
        </div>
        <CurrencySwitcher />
      </div>

      <div className="mt-6 grid gap-6 md:grid-cols-3">
        <div>
          <label htmlFor="est-days" className="label flex justify-between">
            <span>{isNe ? "यात्रा दिन" : "Trip duration"}</span>
            <span className="text-brand-deeper">{days} {isNe ? "दिन" : "days"}</span>
          </label>
          <input id="est-days" type="range" min={1} max={16} value={days} onChange={(e) => setDays(Number(e.target.value))} className="mt-2 w-full accent-[#F25400]" />
        </div>

        <div>
          <label htmlFor="est-group" className="label flex justify-between">
            <span>{isNe ? "समूह संख्या" : "Group size"}</span>
            <span className="text-brand-deeper">{group} {isNe ? "जना" : group === 1 ? "traveller" : "travellers"}</span>
          </label>
          <input id="est-group" type="range" min={1} max={8} value={group} onChange={(e) => setGroup(Number(e.target.value))} className="mt-2 w-full accent-[#F25400]" />
        </div>

        <div>
          <label htmlFor="est-season" className="label">{isNe ? "सिजन" : "Season"}</label>
          <select id="est-season" value={season} onChange={(e) => setSeason(e.target.value as "peak" | "shoulder" | "off")} className="field !py-2.5 text-sm">
            <option value="peak">{isNe ? "मुख्य सिजन (असोज–मंसिर, चैत–जेठ)" : "Peak (Oct–Nov, Mar–May)"}</option>
            <option value="shoulder">{isNe ? "मध्यम सिजन (भदौ, पुस–फागुन)" : "Shoulder (Sep, Dec–Feb)"}</option>
            <option value="off">{isNe ? "अफ-सिजन (असार–साउन)" : "Off-peak (Jun–Aug)"}</option>
          </select>
        </div>
      </div>

      <div className="mt-6 grid gap-4 rounded-3xl bg-cream p-5 dark:bg-slate-900 sm:grid-cols-2">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-ink-mute">{isNe ? "प्रति व्यक्ति अनुमानित" : "Estimated per person"}</p>
          <p className="mt-1 font-display text-2xl font-extrabold text-brand-deeper sm:text-3xl">
            <PriceRange minNpr={perPersonMin} maxNpr={perPersonMax} />
          </p>
        </div>
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-ink-mute">{isNe ? "कुल समूह अनुमान" : "Total group estimate"}</p>
          <p className="mt-1 font-display text-2xl font-extrabold text-mountain dark:text-white sm:text-3xl">
            <PriceRange minNpr={totalMin} maxNpr={totalMax} />
          </p>
        </div>
        <p className="text-xs text-ink-soft sm:col-span-2">
          {isNe
            ? "नोट: यो स्थानीय गाइड, अनुमति र सामान्य बसोबासको अनुमान मात्र हो। अन्तिम मूल्य एपमा गाइडसँग सिधै सहमति गरिन्छ।"
            : "Estimate covers licensed guide, typical permits and basic teahouse meals/lodging. Final prices are agreed directly with your guide inside Connect."}
        </p>
      </div>
    </div>
  );
}
