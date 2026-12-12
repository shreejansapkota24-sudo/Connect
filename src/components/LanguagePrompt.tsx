"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import type { Locale } from "@/lib/i18n";
import { Icon } from "./Icon";

const KEY = "connect_lang_prompt_dismissed";

/** Gentle, dismissible suggestion to switch to Nepali for visitors with Nepal locale/timezone. Never forces redirect. */
export function LanguagePrompt({ locale }: { locale: Locale }) {
  const pathname = usePathname() || "/";
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (locale === "ne") return;
    try {
      if (sessionStorage.getItem(KEY) === "1") return;
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
      const langs = (navigator.languages || [navigator.language]).join(",").toLowerCase();
      if (tz === "Asia/Kathmandu" || langs.includes("ne")) setShow(true);
    } catch {}
  }, [locale]);

  if (!show || locale === "ne") return null;

  const to = pathname.replace(/^\/(en|ne)(?=\/|$)/, "") || "/";

  return (
    <div className="border-b border-brand/15 bg-brand-soft/80 text-xs text-mountain dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200">
      <div className="wrap flex items-center justify-between gap-3 py-2">
        <p className="flex items-center gap-2 font-medium">
          <Icon name="globe" className="h-4 w-4 shrink-0 text-brand" />
          <span>नेपाली भाषामा हेर्ने? View Connect in Nepali?</span>
        </p>
        <div className="flex items-center gap-2">
          <a
            href={`/api/lang?l=ne&to=${encodeURIComponent(to)}`}
            className="rounded-full bg-mountain px-3 py-1 font-bold text-white transition hover:bg-brand dark:bg-brand"
          >
            नेपाली
          </a>
          <button
            type="button"
            aria-label="Dismiss language suggestion"
            onClick={() => {
              setShow(false);
              try {
                sessionStorage.setItem(KEY, "1");
              } catch {}
            }}
            className="inline-flex h-7 w-7 items-center justify-center rounded-full text-stone-500 hover:bg-black/5 dark:text-slate-400"
          >
            <Icon name="close" className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
