"use client";

import { useMemo, useState } from "react";

type Item = { id: string; q: string; a: string; cat: string };
type Group = { id: string; name: string };

/** Searchable FAQ with live suggestions. All data is passed from the server (already localized). */
export function HelpSearch({ groups, items, placeholder, noResults, suggestionsLabel }: { groups: Group[]; items: Item[]; placeholder: string; noResults: string; suggestionsLabel: string }) {
  const [q, setQ] = useState("");
  const query = q.trim().toLowerCase();

  const results = useMemo(() => (query ? items.filter((i) => (i.q + " " + i.a).toLowerCase().includes(query)) : items), [items, query]);
  const suggestions = useMemo(() => (query.length >= 2 ? items.filter((i) => i.q.toLowerCase().includes(query)).slice(0, 5) : []), [items, query]);

  return (
    <div>
      <div className="relative mx-auto max-w-2xl">
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={placeholder} aria-label={placeholder} className="field !rounded-full !py-4 !pl-6 text-lg shadow-card" list="faq-suggestions" />
        <datalist id="faq-suggestions">
          {suggestions.map((s) => (
            <option key={s.id} value={s.q} />
          ))}
        </datalist>
      </div>
      {query && suggestions.length > 0 && (
        <div className="mx-auto mt-3 max-w-2xl text-sm text-ink-mute">
          <span className="font-semibold">{suggestionsLabel}: </span>
          {suggestions.map((s, i) => (
            <button key={s.id} type="button" onClick={() => setQ(s.q)} className="mr-3 underline decoration-dotted underline-offset-2 hover:text-brand-deeper">
              {s.q}
              {i < suggestions.length - 1 ? "" : ""}
            </button>
          ))}
        </div>
      )}

      <div className="mx-auto mt-10 max-w-3xl space-y-10">
        {results.length === 0 && <p className="rounded-3xl bg-slate-50 p-8 text-center text-ink-soft">{noResults}</p>}
        {groups.map((g) => {
          const list = results.filter((r) => r.cat === g.id);
          if (!list.length) return null;
          return (
            <section key={g.id} aria-labelledby={`g-${g.id}`}>
              <h2 id={`g-${g.id}`} className="mb-4 text-2xl">
                {g.name}
              </h2>
              <div className="space-y-3">
                {list.map((i) => (
                  <details key={i.id} open={!!query} className="group rounded-2xl border border-slate-200 bg-white p-5 open:shadow-card">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-lg font-semibold text-slate-900">
                      {i.q}
                      <span className="text-brand transition group-open:rotate-45 text-2xl leading-none">+</span>
                    </summary>
                    <p className="mt-3 whitespace-pre-line text-ink-soft">{i.a}</p>
                  </details>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
