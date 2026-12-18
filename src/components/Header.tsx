"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Icon } from "./Icon";
import { BrandLogo } from "./BrandLogo";
import { LangSwitch } from "./LangSwitch";
import { usePreferences } from "./PreferencesProvider";
import type { Locale } from "@/lib/i18n";

type NavItem = { href: string; label: string };

/**
 * Sticky navbar modelled on Pathao's clean single-row spacing and mobile drawer:
 *  Logo | Tourists | Guides | Destinations | How it works | Safety & trust | Help & Support | EN/Nepali | Download
 * Clicking "Help & Support" opens the single chat panel (zero floating chat buttons elsewhere).
 */
export function Header({
  locale,
  logoUrl,
  siteName,
  nav,
  ctaLabel,
  ctaHref,
  menuLabel,
}: {
  locale: Locale;
  logoUrl: string;
  siteName: string;
  nav: NavItem[];
  ctaLabel: string;
  ctaHref: string;
  menuLabel: string;
}) {
  const pathname = usePathname() || "/";
  const { theme } = usePreferences();
  const [open, setOpen] = useState(false);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  const isNe = locale === "ne";
  const supportLabel = isNe ? "सहायता" : "Help & Support";

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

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

  function openSupportChat() {
    setOpen(false);
    window.dispatchEvent(new CustomEvent("connect:open-chat"));
  }

  const normalizedPath = pathname.replace(/^\/en(?=\/|$)/, "") || "/";

  return (
    <header className="sticky top-0 z-40 border-b border-stone-200 bg-white dark:border-slate-800 dark:bg-[#0B1322]">
      <div className="wrap flex h-[70px] items-center justify-between gap-2">
        <Link href={locale === "ne" ? "/ne" : "/"} className="shrink-0" aria-label={siteName}>
          <BrandLogo logoUrl={logoUrl} siteName={siteName} dark={theme === "dark"} />
        </Link>

        {/* Desktop navigation: evenly aligned single row */}
        <nav className="hidden items-center gap-0.5 lg:flex xl:gap-1" aria-label="Main">
          {nav.map((n) => {
            const active = normalizedPath === n.href || (n.href !== "/" && normalizedPath.startsWith(n.href + "/"));
            return (
              <Link
                key={n.href}
                href={n.href}
                aria-current={active ? "page" : undefined}
                className={`whitespace-nowrap rounded-lg px-2.5 py-2 text-[13.5px] font-medium transition-colors xl:px-3 xl:text-sm ${
                  active
                    ? "bg-brand-soft font-semibold text-brand-deeper dark:bg-slate-800 dark:text-orange-300"
                    : "text-stone-700 hover:bg-stone-100 hover:text-mountain dark:text-slate-200 dark:hover:bg-slate-800"
                }`}
              >
                {n.label}
              </Link>
            );
          })}
          <button
            type="button"
            onClick={openSupportChat}
            className="whitespace-nowrap rounded-lg px-2.5 py-2 text-[13.5px] font-medium text-stone-700 transition-colors hover:bg-stone-100 hover:text-brand-deeper dark:text-slate-200 dark:hover:bg-slate-800 xl:px-3 xl:text-sm"
          >
            {supportLabel}
          </button>
        </nav>

        {/* Right utility controls */}
        <div className="flex shrink-0 items-center gap-2">
          <LangSwitch locale={locale} className="hidden lg:inline-flex" />
          <Link
            href={ctaHref}
            className="inline-flex min-h-[40px] items-center justify-center whitespace-nowrap rounded-xl bg-[#C94100] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#AD3700]"
          >
            {ctaLabel}
          </Link>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-stone-200 bg-white text-mountain transition-colors hover:border-stone-300 dark:border-slate-700 dark:bg-slate-900 dark:text-white lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={menuLabel}
          >
            <Icon name={open ? "close" : "menu"} />
          </button>
        </div>
      </div>

      {/* Mobile hamburger drawer matching Pathao's full-width clean divider rows */}
      {open && (
        <div
          id="mobile-menu"
          role="dialog"
          aria-modal="true"
          aria-label={menuLabel}
          className="fixed inset-0 z-50 flex h-[100dvh] flex-col bg-white dark:bg-[#0B1322] lg:hidden"
        >
          <div className="wrap flex h-[70px] items-center justify-between border-b border-stone-200 dark:border-slate-800">
            <BrandLogo logoUrl={logoUrl} siteName={siteName} dark={theme === "dark"} />
            <button
              ref={closeBtnRef}
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close menu"
              className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-stone-200 text-mountain dark:border-slate-700 dark:text-white"
            >
              <Icon name="close" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-5 py-2">
            <nav className="flex flex-col" aria-label="Mobile">
              {nav.map((n) => {
                const active = normalizedPath === n.href;
                return (
                  <Link
                    key={n.href}
                    href={n.href}
                    onClick={() => setOpen(false)}
                    className={`flex min-h-[52px] items-center justify-between border-b border-stone-200 text-base font-semibold transition-colors dark:border-slate-800 ${
                      active ? "text-brand-deeper dark:text-orange-300" : "text-mountain hover:text-brand-deeper dark:text-slate-100"
                    }`}
                  >
                    {n.label}
                    <Icon name="chevronRight" className="h-4 w-4 text-stone-400" />
                  </Link>
                );
              })}

              <button
                type="button"
                onClick={openSupportChat}
                className="flex min-h-[52px] w-full items-center justify-between border-b border-stone-200 text-left text-base font-semibold text-mountain transition-colors hover:text-brand-deeper dark:border-slate-800 dark:text-slate-100"
              >
                {supportLabel}
                <Icon name="chat" className="h-4 w-4 text-brand" />
              </button>
            </nav>

            <div className="mt-6 flex flex-col gap-4 pb-8">
              <Link href={ctaHref} onClick={() => setOpen(false)} className="btn btn-primary w-full">
                {ctaLabel}
              </Link>
              <div className="flex items-center justify-between pt-2">
                <span className="text-sm font-medium text-stone-600 dark:text-slate-300">
                  {isNe ? "भाषा छान्नुहोस्" : "Language"}
                </span>
                <LangSwitch locale={locale} />
              </div>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
