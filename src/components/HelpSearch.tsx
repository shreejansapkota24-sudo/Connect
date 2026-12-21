"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { FaqAccordion } from "./FaqAccordion";

type Item = { id: string; q: string; a: string; cat: string };
type Group = { id: string; name: string };

/** Categorised, searchable FAQ with accessible accordions and direct human support trigger. */
export function HelpSearch({
  groups,
  items,
  placeholder,
  noResults,
  allLabel = "All topics",
  talkAgentLabel = "Talk with a Human Agent",
}: {
  groups: Group[];
  items: Item[];
  placeholder: string;
  noResults: string;
  suggestionsLabel?: string;
  allLabel?: string;
  talkAgentLabel?: string;
}) {
  const [q, setQ] = useState("");
  const [activeCat, setActiveCat] = useState<string>("all");
  const query = q.trim().toLowerCase();

  const results = useMemo(() => {
    return items.filter((item) => {
      const catMatch = activeCat === "all" || item.cat === activeCat;
      if (!catMatch) return false;
      if (!query) return true;
      return `${item.q} ${item.a}`.toLowerCase().includes(query);
    });
  }, [items, activeCat, query]);

  const visibleGroups = activeCat === "all" ? groups : groups.filter((g) => g.id === activeCat);

  return (
    <div>
      {/* Search bar */}
      <div className="relative mx-auto max-w-2xl">
        <Search className="pointer-events-none absolute left-5 top-1/2 h-5 w-5 -translate-y-1/2 text-stone-400" aria-hidden="true" />
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={placeholder}
          aria-label={placeholder}
          className="field !rounded-2xl !py-4 !pl-12 !pr-5 shadow-card"
        />
      </div>

      {/* Category filter pills */}
      <div className="mx-auto mt-6 flex max-w-4xl flex-wrap justify-center gap-2" role="tablist" aria-label="FAQ categories">
        <button
          type="button"
          role="tab"
          aria-selected={activeCat === "all"}
          onClick={() => setActiveCat("all")}
          className={`min-h-[40px] rounded-xl px-4 py-2 text-sm font-semibold transition ${
            activeCat === "all"
              ? "bg-mountain text-white dark:bg-brand"
              : "border border-stone-200 bg-white text-stone-700 hover:border-brand/40 hover:text-brand-deeper dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          }`}
        >
          {allLabel} ({items.length})
        </button>
        {groups.map((g) => {
          const count = items.filter((i) => i.cat === g.id).length;
          const active = activeCat === g.id;
          return (
            <button
              key={g.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveCat(g.id)}
              className={`min-h-[40px] rounded-xl px-4 py-2 text-sm font-semibold transition ${
                active
                  ? "bg-mountain text-white dark:bg-brand"
                  : "border border-stone-200 bg-white text-stone-700 hover:border-brand/40 hover:text-brand-deeper dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              }`}
            >
              {g.name} ({count})
            </button>
          );
        })}
      </div>

      {/* Categorised accordions */}
      <div className="mx-auto mt-10 max-w-3xl space-y-10">
        {results.length === 0 && (
          <div className="rounded-2xl border border-stone-200 bg-cream p-8 text-center dark:border-slate-800 dark:bg-[#0E182B]">
            <p className="text-base text-ink-soft">{noResults}</p>
            <button
              type="button"
              onClick={() => window.dispatchEvent(new CustomEvent("connect:open-agent"))}
              className="btn btn-primary mt-4 text-sm"
            >
              {talkAgentLabel}
            </button>
          </div>
        )}

        {visibleGroups.map((g) => {
          const list = results.filter((r) => r.cat === g.id);
          if (!list.length) return null;
          return (
            <section key={g.id} aria-labelledby={`g-${g.id}`}>
              <h2 id={`g-${g.id}`} className="mb-4 text-xl font-bold text-mountain dark:text-white sm:text-2xl">
                {g.name}
              </h2>
              <FaqAccordion items={list} defaultOpenId={query ? list[0]?.id : undefined} />
            </section>
          );
        })}
      </div>
    </div>
  );
}
