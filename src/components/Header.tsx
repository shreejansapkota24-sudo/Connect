"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Icon } from "./Icon";
import { BrandLogo } from "./BrandLogo";
import { LangSwitch } from "./LangSwitch";
import type { Locale } from "@/lib/i18n";

type NavItem = { href: string; label: string };

export function Header({ locale, logoUrl, siteName, nav, ctaLabel, ctaHref, menuLabel }: { locale: Locale; logoUrl: string; siteName: string; nav: NavItem[]; ctaLabel: string; ctaHref: string; menuLabel: string }) {
  const pathname = usePathname() || "/";
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [progress, setProgress] = useState(0);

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
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const normalizedPath = pathname.replace(/^\/en(?=\/|$)/, "") || "/";

  return (
    <header
      className={`sticky top-0 z-40 transition-all duration-300 ${
        scrolled ? "bg-white/90 shadow-[0_8px_30px_-12px_rgba(28,25,23,0.14)] backdrop-blur-lg" : "border-b border-stone-100 bg-white/95 backdrop-blur"
      }`}
    >
      {/* Subtle scroll progress bar */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-transparent" aria-hidden="true">
        <div className="h-full bg-gradient-to-r from-brand via-brand-dark to-amber-400 transition-[width] duration-150" style={{ width: `${progress}%`, opacity: scrolled ? 1 : 0 }} />
      </div>

      <div className="wrap flex h-16 items-center justify-between gap-4 sm:h-[76px]">
        <Link href={locale === "ne" ? "/ne" : "/"} className="shrink-0 transition-transform duration-200 hover:scale-[1.02]" aria-label={siteName}>
          <BrandLogo logoUrl={logoUrl} siteName={siteName} />
        </Link>

        <nav className="hidden items-center gap-1 rounded-full border border-stone-200/70 bg-stone-50/80 p-1 lg:flex" aria-label="Main">
          {nav.map((n) => {
            const active = normalizedPath === n.href || (n.href !== "/" && normalizedPath.startsWith(n.href + "/"));
            return (
              <Link
                key={n.href}
                href={n.href}
                aria-current={active ? "page" : undefined}
                className={`rounded-full px-4 py-1.5 text-[14.5px] font-semibold transition-all duration-200 ${
                  active ? "bg-white text-brand-deeper shadow-sm" : "text-stone-700 hover:bg-white/70 hover:text-brand-deeper"
                }`}
              >
                {n.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5 sm:gap-3">
          <LangSwitch locale={locale} className="hidden sm:inline-flex" />
          <Link href={ctaHref} className="btn btn-primary hidden !px-5 !py-2.5 text-sm sm:inline-flex">
            {ctaLabel}
          </Link>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-stone-200 bg-white text-stone-800 shadow-sm transition hover:border-brand lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={menuLabel}
          >
            <Icon name={open ? "close" : "menu"} />
          </button>
        </div>
      </div>

      {open && (
        <div id="mobile-menu" className="fixed inset-x-0 top-16 bottom-0 z-40 overflow-y-auto bg-white/98 px-5 pb-10 pt-4 backdrop-blur-xl lg:hidden">
          <nav className="flex flex-col" aria-label="Mobile">
            {nav.map((n) => {
              const active = normalizedPath === n.href;
              return (
                <Link
                  key={n.href}
                  href={n.href}
                  onClick={() => setOpen(false)}
                  className={`flex items-center justify-between border-b border-stone-100 py-4 text-lg font-bold transition ${active ? "text-brand-deeper" : "text-stone-800 hover:text-brand-deeper"}`}
                >
                  {n.label}
                  <Icon name="arrow" className="h-4 w-4 opacity-50" />
                </Link>
              );
            })}
          </nav>
          <div className="mt-6 flex flex-col gap-4">
            <Link href={ctaHref} onClick={() => setOpen(false)} className="btn btn-primary w-full">
              {ctaLabel}
            </Link>
            <div className="flex items-center justify-between pt-1">
              <LangSwitch locale={locale} />
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
