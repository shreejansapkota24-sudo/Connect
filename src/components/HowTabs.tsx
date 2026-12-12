"use client";

import { useState } from "react";
import { Icon } from "./Icon";

type Step = { title: string; text: string };

/** Home "How it works": numbered steps with a tourist / guide tab switch and connected desktop timeline. */
export function HowTabs({ tourist, guide, touristLabel, guideLabel }: { tourist: Step[]; guide: Step[]; touristLabel: string; guideLabel: string }) {
  const [tab, setTab] = useState<"tourist" | "guide">("tourist");
  const steps = tab === "tourist" ? tourist : guide;
  const icons = tab === "tourist" ? ["download", "search", "chat", "check"] : ["download", "doc", "shield", "map"];

  const tabBtn = (id: "tourist" | "guide", label: string) => (
    <button
      role="tab"
      id={`tab-${id}`}
      aria-selected={tab === id}
      aria-controls="how-panel"
      onClick={() => setTab(id)}
      className={`rounded-full px-6 py-2.5 text-sm font-bold transition-all duration-200 sm:text-base ${
        tab === id ? "bg-gradient-to-b from-brand to-brand-dark text-white shadow-glow" : "text-stone-600 hover:text-stone-900"
      }`}
    >
      {label}
    </button>
  );

  return (
    <div>
      <div role="tablist" className="mx-auto mb-12 flex w-fit gap-1.5 rounded-full border border-stone-200 bg-white p-1.5 shadow-sm">
        {tabBtn("tourist", touristLabel)}
        {tabBtn("guide", guideLabel)}
      </div>
      <div className="relative">
        {/* Horizontal connector line on desktop */}
        <div className="pointer-events-none absolute left-12 right-12 top-10 hidden h-0.5 bg-gradient-to-r from-brand/20 via-brand/45 to-brand/20 lg:block" aria-hidden="true" />
        <div id="how-panel" role="tabpanel" aria-labelledby={`tab-${tab}`}>
          <ol className="relative grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((s, i) => (
              <li key={`${tab}-${i}`} className="group relative rounded-3xl border border-stone-200/80 bg-white p-6 pt-8 shadow-card transition-all duration-300 hover:-translate-y-1.5 hover:border-brand/30 hover:shadow-lift dark:border-slate-800 dark:bg-[#101C30]">
                <div className="flex items-center justify-between">
                  <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-soft text-brand-deeper transition-all duration-300 group-hover:scale-105 group-hover:bg-brand group-hover:text-white">
                    <Icon name={icons[i] ?? "check"} />
                  </span>
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-mountain text-xs font-extrabold text-white ring-4 ring-stone-100 dark:ring-slate-800">
                    0{i + 1}
                  </span>
                </div>
                <h3 className="mt-5 text-lg font-bold">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-soft">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}
