"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Icon } from "./Icon";
import { BrandLogo } from "./BrandLogo";
import { LangSwitch } from "./LangSwitch";
import { CurrencySwitcher, usePreferences } from "./PreferencesProvider";
import type { Locale } from "@/lib/i18n";

type NavItem = { href: string; label: string };

export function Header({ locale, logoUrl, siteName, nav, ctaLabel, ctaHref, menuLabel }: { locale: Locale; logoUrl: string; siteName: string; nav: NavItem[]; ctaLabel: string; ctaHref: string; menuLabel: string }) {
  const pathname = usePathname() || "/";
  const { theme, toggleTheme } = usePreferences();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [progress, setProgress] = useState(0);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  // Close mobile menu automatically on route change
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    const on = () => {
      const y = window.scrollY;
      setScrolled(y > 10);
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? Math.min(100, Math.round((y / max) * 100)) : 0);
    };
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    if (open) {
      closeBtnRef.current?.focus();
      const onKey = (e: KeyboardEvent) => {
        if (e.key === "Escape") setOpen(false);
      };
      window.addEventListener("keydown", onKey);
      return () => {
        document.body.style.overflow = "";
        window.removeEventListener("keydown", onKey);
      };
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const normalizedPath = pathname.replace(/^\/en(?=\/|$)/, "") || "/";

  return (
    <header
      className={`sticky top-0 z-40 transition-all duration-300 ${
        scrolled
          ? "bg-white/92 shadow-[0_8px_30px_-12px_rgba(15,34,61,0.14)] backdrop-blur-lg dark:bg-[#0B1322]/92"
          : "border-b border-stone-200/70 bg-white/95 backdrop-blur dark:border-slate-800 dark:bg-[#0B1322]/95"
      }`}
    >
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-transparent" aria-hidden="true">
        <div className="h-full bg-gradient-to-r from-brand via-brand-dark to-amber-400 transition-[width] duration-150" style={{ width: `${progress}%`, opacity: scrolled ? 1 : 0 }} />
      </div>

      <div className="wrap flex h-16 items-center justify-between gap-3 sm:h-[74px]">
        <Link href={locale === "ne" ? "/ne" : "/"} className="shrink-0 transition-transform duration-200 hover:scale-[1.02]" aria-label={siteName}>
          <BrandLogo logoUrl={logoUrl} siteName={siteName} dark={theme === "dark"} />
        </Link>

        <nav className="hidden items-center gap-0.5 rounded-full border border-stone-200/80 bg-cream/80 p-1 dark:border-slate-800 dark:bg-slate-900/90 xl:flex" aria-label="Main">
          {nav.map((n) => {
            const active = normalizedPath === n.href || (n.href !== "/" && normalizedPath.startsWith(n.href + "/"));
            return (
              <Link
                key={n.href}
                href={n.href}
                aria-current={active ? "page" : undefined}
                className={`rounded-full px-3.5 py-1.5 text-sm font-semibold transition-all duration-200 ${
                  active
                    ? "bg-white text-brand-deeper shadow-sm dark:bg-slate-800 dark:text-orange-300"
                    : "text-stone-700 hover:bg-white/80 hover:text-brand-deeper dark:text-slate-300 dark:hover:bg-slate-800/70"
                }`}
              >
                {n.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <div className="hidden md:block">
            <CurrencySwitcher compact />
          </div>
          <LangSwitch locale={locale} className="hidden sm:inline-flex" />
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-stone-200 bg-white text-mountain transition hover:border-brand dark:border-slate-700 dark:bg-slate-900 dark:text-amber-300"
          >
            <Icon name={theme === "dark" ? "sun" : "moon"} className="h-4 w-4" />
          </button>
          <Link href={ctaHref} className="btn btn-primary hidden !px-5 !py-2.5 text-sm sm:inline-flex">
            {ctaLabel}
          </Link>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-stone-200 bg-white text-mountain shadow-sm transition hover:border-brand dark:border-slate-700 dark:bg-slate-900 dark:text-white xl:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={menuLabel}
          >
            <Icon name={open ? "close" : "menu"} />
          </button>
        </div>
      </div>

      {/* Accessible full-screen mobile drawer using 100dvh */}
      {open && (
        <div
          id="mobile-menu"
          role="dialog"
          aria-modal="true"
          aria-label={menuLabel}
          className="fixed inset-0 z-50 flex h-[100dvh] flex-col bg-white dark:bg-[#0B1322] xl:hidden"
        >
          <div className="wrap flex h-16 items-center justify-between border-b border-stone-100 dark:border-slate-800">
            <BrandLogo logoUrl={logoUrl} siteName={siteName} dark={theme === "dark"} />
            <button
              ref={closeBtnRef}
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close menu"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-stone-200 dark:border-slate-700"
            >
              <Icon name="close" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-5 py-4">
            <nav className="flex flex-col" aria-label="Mobile">
              {nav.map((n) => {
                const active = normalizedPath === n.href;
                return (
                  <Link
                    key={n.href}
                    href={n.href}
                    onClick={() => setOpen(false)}
                    className={`flex min-h-[52px] items-center justify-between border-b border-stone-100 text-lg font-bold transition dark:border-slate-800 ${
                      active ? "text-brand-deeper dark:text-orange-300" : "text-mountain hover:text-brand-deeper dark:text-slate-100"
                    }`}
                  >
                    {n.label}
                    <Icon name="chevronRight" className="h-4 w-4 opacity-50" />
                  </Link>
                );
              })}
            </nav>

            <div className="mt-6 flex flex-col gap-4 pb-8">
              <Link href={ctaHref} onClick={() => setOpen(false)} className="btn btn-primary w-full">
                {ctaLabel}
              </Link>
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <LangSwitch locale={locale} />
                <CurrencySwitcher />
              </div>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
