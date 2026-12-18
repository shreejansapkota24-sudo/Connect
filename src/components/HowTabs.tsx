"use client";

import { useState } from "react";
import { Icon } from "./Icon";

type Step = { title: string; text: string };

/** Clean flat numbered step cards in a single 4-column desktop row (stacked on mobile). */
export function HowTabs({
  tourist,
  guide,
  touristLabel,
  guideLabel,
}: {
  tourist: Step[];
  guide: Step[];
  touristLabel: string;
  guideLabel: string;
}) {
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
      className={`min-h-[44px] rounded-xl px-5 py-2 text-sm font-semibold transition-colors ${
        tab === id
          ? "bg-mountain text-white dark:bg-brand"
          : "text-stone-700 hover:bg-stone-100 hover:text-mountain dark:text-slate-200 dark:hover:bg-slate-800"
      }`}
    >
      {label}
    </button>
  );

  return (
    <div>
      <div role="tablist" className="mb-10 inline-flex gap-1 rounded-2xl border border-stone-200 bg-white p-1 dark:border-slate-700 dark:bg-slate-900">
        {tabBtn("tourist", touristLabel)}
        {tabBtn("guide", guideLabel)}
      </div>

      <div id="how-panel" role="tabpanel" aria-labelledby={`tab-${tab}`}>
        <ol className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((s, i) => (
            <li
              key={`${tab}-${i}`}
              className="flex flex-col rounded-2xl border border-stone-200 bg-white p-6 dark:border-slate-800 dark:bg-[#101C30]"
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-brand-soft text-brand-deeper">
                  <Icon name={icons[i] ?? "check"} className="h-5 w-5" />
                </span>
                <span className="text-sm font-bold text-stone-500 dark:text-slate-400">0{i + 1}</span>
              </div>
              <h3 className="mt-5 text-lg font-bold text-mountain dark:text-white">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">{s.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
