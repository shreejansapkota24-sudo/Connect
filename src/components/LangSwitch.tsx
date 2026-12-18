"use client";

import { usePathname } from "next/navigation";
import type { Locale } from "@/lib/i18n";

export function LangSwitch({ locale, className = "" }: { locale: Locale; className?: string }) {
  const pathname = usePathname() || "/";
  const to = pathname.replace(/^\/(en|ne)(?=\/|$)/, "") || "/";
  const link = (l: Locale, label: string) => (
    <a
      href={`/api/lang?l=${l}&to=${encodeURIComponent(to)}`}
      hrefLang={l}
      lang={l}
      aria-current={locale === l ? "true" : undefined}
      className={`rounded-lg px-2.5 py-1.5 text-sm font-semibold transition ${locale === l ? "bg-mountain text-white dark:bg-brand" : "text-stone-700 hover:bg-stone-100 dark:text-slate-200 dark:hover:bg-slate-800"}`}
    >
      {label}
    </a>
  );
  return (
    <div className={`inline-flex items-center gap-0.5 rounded-xl border border-stone-200 bg-white p-0.5 dark:border-slate-700 dark:bg-slate-900 ${className}`} role="group" aria-label="Language">
      {link("en", "EN")}
      {link("ne", "नेपाली")}
    </div>
  );
}
