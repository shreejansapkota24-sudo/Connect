"use client";

import { useState } from "react";
import type { HomeSectionState } from "@/lib/settings";

type Item = HomeSectionState & { label: string };

export function HomeSectionEditor({ initial, action }: { initial: Item[]; action: (fd: FormData) => Promise<void> }) {
  const [items, setItems] = useState(initial);

  function move(i: number, delta: number) {
    const j = i + delta;
    if (j < 0 || j >= items.length) return;
    const copy = [...items];
    [copy[i], copy[j]] = [copy[j], copy[i]];
    setItems(copy);
  }

  function toggle(i: number) {
    setItems((prev) => prev.map((it, idx) => (idx === i ? { ...it, visible: !it.visible } : it)));
  }

  return (
    <form action={action} className="max-w-2xl space-y-4">
      <input type="hidden" name="sections" value={JSON.stringify(items.map(({ id, visible }) => ({ id, visible })))} />
      <ul className="space-y-2">
        {items.map((it, i) => (
          <li key={it.id} className={`flex items-center justify-between gap-3 rounded-2xl border bg-white px-4 py-3 ${it.visible ? "border-slate-200" : "border-slate-100 opacity-60"}`}>
            <label className="flex cursor-pointer items-center gap-3 font-semibold text-slate-800">
              <input type="checkbox" checked={it.visible} onChange={() => toggle(i)} className="h-4 w-4 accent-[rgb(var(--brand))]" />
              <span>{it.label}</span>
              <span className="font-mono text-xs font-normal text-slate-400">#{it.id}</span>
            </label>
            <div className="flex gap-1">
              <button type="button" onClick={() => move(i, -1)} disabled={i === 0} className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-bold hover:bg-slate-50 disabled:opacity-30" aria-label="Move up">
                ↑
              </button>
              <button type="button" onClick={() => move(i, 1)} disabled={i === items.length - 1} className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-bold hover:bg-slate-50 disabled:opacity-30" aria-label="Move down">
                ↓
              </button>
            </div>
          </li>
        ))}
      </ul>
      <button type="submit" className="btn btn-primary">
        Save section order
      </button>
    </form>
  );
}
