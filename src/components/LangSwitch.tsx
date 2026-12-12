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
      className={`rounded-full px-2.5 py-1 text-sm font-semibold transition ${locale === l ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-100"}`}
    >
      {label}
    </a>
  );
  return (
    <div className={`inline-flex items-center gap-0.5 rounded-full border border-slate-200 bg-white p-0.5 ${className}`} role="group" aria-label="Language">
      {link("en", "EN")}
      {link("ne", "नेपाली")}
    </div>
  );
}
