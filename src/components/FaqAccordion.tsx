"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";

export interface AccordionItem {
  id: string;
  q: string;
  a: string;
}

/** Accessible accordion with explicit aria-expanded, aria-controls, and visible keyboard focus states. */
export function FaqAccordion({ items, defaultOpenId }: { items: AccordionItem[]; defaultOpenId?: string }) {
  const [openId, setOpenId] = useState<string | null>(defaultOpenId ?? null);

  return (
    <div className="space-y-3">
      {items.map((item) => {
        const isOpen = openId === item.id;
        const btnId = `faq-btn-${item.id}`;
        const panelId = `faq-panel-${item.id}`;

        return (
          <div
            key={item.id}
            className={`rounded-2xl border bg-white transition-all duration-200 dark:bg-[#101C30] ${
              isOpen
                ? "border-brand/40 shadow-card dark:border-brand/45"
                : "border-stone-200 hover:border-stone-300 dark:border-slate-800 dark:hover:border-slate-700"
            }`}
          >
            <h3>
              <button
                id={btnId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpenId(isOpen ? null : item.id)}
                className="flex min-h-[56px] w-full items-center justify-between gap-4 rounded-2xl px-5 py-4 text-left text-base font-semibold text-mountain transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-brand dark:text-white sm:px-6 sm:text-[17px]"
              >
                <span>{item.q}</span>
                <span
                  aria-hidden="true"
                  className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-all duration-200 ${
                    isOpen ? "rotate-180 bg-brand text-white" : "bg-brand-soft text-brand-deeper dark:bg-slate-800 dark:text-orange-300"
                  }`}
                >
                  <ChevronDown className="h-4 w-4" strokeWidth={2.5} />
                </span>
              </button>
            </h3>
            <div
              id={panelId}
              role="region"
              aria-labelledby={btnId}
              hidden={!isOpen}
              className="border-t border-stone-100 px-5 pb-5 pt-3.5 text-sm leading-relaxed text-ink-soft dark:border-slate-800 sm:px-6 sm:text-base"
            >
              <p className="whitespace-pre-line">{item.a}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
