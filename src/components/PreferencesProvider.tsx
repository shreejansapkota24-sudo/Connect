"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { formatMoney, formatRange, type CurrencyCode } from "@/config/site";

type Theme = "light" | "dark";

interface PrefsCtx {
  theme: Theme;
  toggleTheme: () => void;
  currency: CurrencyCode;
  setCurrency: (c: CurrencyCode) => void;
}

const Ctx = createContext<PrefsCtx>({
  theme: "light",
  toggleTheme: () => {},
  currency: "NPR",
  setCurrency: () => {},
});

const THEME_KEY = "connect_theme_v1";
const CURRENCY_KEY = "connect_currency_v1";

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>("light");
  const [currency, setCurrencyState] = useState<CurrencyCode>("NPR");

  useEffect(() => {
    try {
      const savedTheme = localStorage.getItem(THEME_KEY);
      const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
      const initial: Theme = savedTheme === "dark" || savedTheme === "light" ? savedTheme : prefersDark ? "dark" : "light";
      setTheme(initial);
      document.documentElement.classList.toggle("dark", initial === "dark");

      const savedCur = localStorage.getItem(CURRENCY_KEY);
      if (savedCur === "NPR" || savedCur === "USD" || savedCur === "EUR") setCurrencyState(savedCur);
    } catch {}
  }, []);

  function toggleTheme() {
    setTheme((prev) => {
      const next: Theme = prev === "dark" ? "light" : "dark";
      document.documentElement.classList.toggle("dark", next === "dark");
      try {
        localStorage.setItem(THEME_KEY, next);
      } catch {}
      return next;
    });
  }

  function setCurrency(c: CurrencyCode) {
    setCurrencyState(c);
    try {
      localStorage.setItem(CURRENCY_KEY, c);
    } catch {}
  }

  return <Ctx.Provider value={{ theme, toggleTheme, currency, setCurrency }}>{children}</Ctx.Provider>;
}

export function usePreferences() {
  return useContext(Ctx);
}

export function Price({ npr, className = "" }: { npr: number; className?: string }) {
  const { currency } = usePreferences();
  return <span className={className}>{formatMoney(npr, currency)}</span>;
}

export function PriceRange({ minNpr, maxNpr, className = "" }: { minNpr: number; maxNpr: number; className?: string }) {
  const { currency } = usePreferences();
  return <span className={className}>{formatRange(minNpr, maxNpr, currency)}</span>;
}

export function CurrencySwitcher({ compact = false }: { compact?: boolean }) {
  const { currency, setCurrency } = usePreferences();
  const codes: CurrencyCode[] = ["NPR", "USD", "EUR"];
  return (
    <div
      className={`inline-flex items-center rounded-full border border-stone-200 bg-white p-0.5 dark:border-slate-700 dark:bg-slate-900 ${compact ? "text-xs" : "text-sm"}`}
      role="group"
      aria-label="Currency"
    >
      {codes.map((c) => (
        <button
          key={c}
          type="button"
          onClick={() => setCurrency(c)}
          aria-pressed={currency === c}
          className={`min-h-[32px] rounded-full px-2.5 py-1 font-bold transition ${
            currency === c ? "bg-mountain text-white dark:bg-brand" : "text-stone-600 hover:text-mountain dark:text-slate-300"
          }`}
        >
          {c}
        </button>
      ))}
    </div>
  );
}
