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
 * Sticky navbar modelled on Pathao's clean alignment:
 *  - Smooth 250ms orange underline slide + soft highlight on every item (including Help & Support & Talk with agent)
 *  - Active page or active chat panel stays highlighted
 *  - Subtle shadow & backdrop blur appears smoothly once scrolled
 *  - Separate triggers: "Help & Support" (AI + FAQ) and "Talk with agent" (live human chat)
 *  - Light / Dark mode toggle included on both desktop and mobile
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
  const { theme, toggleTheme } = usePreferences();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activePanel, setActivePanel] = useState<"none" | "support" | "agent">("none");
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  const isNe = locale === "ne";
  const supportLabel = isNe ? "सहायता" : "Help & Support";
  const agentLabel = isNe ? "एजेन्टसँग कुरा" : "Talk with agent";

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onPanelState = (e: Event) => {
      const detail = (e as CustomEvent<{ panel: "none" | "support" | "agent" }>).detail;
      if (detail && detail.panel) setActivePanel(detail.panel);
    };
    window.addEventListener("connect:panel-state", onPanelState);
    return () => window.removeEventListener("connect:panel-state", onPanelState);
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

  function openSupportPanel() {
    setOpen(false);
    window.dispatchEvent(new CustomEvent("connect:open-support"));
  }

  function openAgentPanel() {
    setOpen(false);
    window.dispatchEvent(new CustomEvent("connect:open-agent"));
  }

  const normalizedPath = pathname.replace(/^\/en(?=\/|$)/, "") || "/";

  const navItemCls = (isActive: boolean) =>
    `relative whitespace-nowrap rounded-lg px-2 py-2 text-[13px] font-medium transition-all duration-[250ms] ease-out after:pointer-events-none after:absolute after:bottom-0.5 after:left-2 after:right-2 after:h-[2px] after:origin-left after:rounded-full after:bg-brand after:transition-transform after:duration-[250ms] after:ease-out xl:px-2.5 xl:text-[13.5px] ${
      isActive
        ? "bg-brand-soft/80 font-semibold text-brand-deeper after:scale-x-100 dark:bg-slate-800 dark:text-orange-300"
        : "text-stone-700 after:scale-x-0 hover:bg-brand-soft/50 hover:text-brand-deeper hover:after:scale-x-100 dark:text-slate-200 dark:hover:bg-slate-800/80 dark:hover:text-orange-300"
    }`;

  return (
    <header
      className={`sticky top-0 z-40 border-b transition-all duration-300 ease-out ${
        scrolled
          ? "border-stone-200/80 bg-white/92 shadow-[0_6px_24px_-12px_rgba(15,34,61,0.18)] backdrop-blur-md dark:border-slate-800 dark:bg-[#0B1322]/92"
          : "border-stone-200 bg-white dark:border-slate-800 dark:bg-[#0B1322]"
      }`}
    >
      <div className="mx-auto flex h-[70px] w-full max-w-[1280px] items-center justify-between gap-2 px-4 sm:px-6 lg:px-8">
        <Link href={locale === "ne" ? "/ne" : "/"} className="shrink-0 transition-opacity duration-200 hover:opacity-85" aria-label={siteName}>
          <BrandLogo logoUrl={logoUrl} siteName={siteName} dark={theme === "dark"} />
        </Link>

        {/* Desktop navigation: clean single row on xl+ (1280px+) */}
        <nav className="hidden items-center gap-0.5 xl:flex" aria-label="Main">
          {nav.map((n) => {
            const active = normalizedPath === n.href || (n.href !== "/" && normalizedPath.startsWith(n.href + "/"));
            return (
              <Link key={n.href} href={n.href} aria-current={active ? "page" : undefined} className={navItemCls(active)}>
                {n.label}
              </Link>
            );
          })}

          <button type="button" onClick={openSupportPanel} aria-pressed={activePanel === "support"} className={navItemCls(activePanel === "support")}>
            {supportLabel}
          </button>

          <button type="button" onClick={openAgentPanel} aria-pressed={activePanel === "agent"} className={navItemCls(activePanel === "agent")}>
            {agentLabel}
          </button>
        </nav>

        {/* Right utility controls */}
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            title={theme === "dark" ? "Light mode" : "Dark mode"}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-stone-200 bg-white text-mountain transition-colors duration-200 hover:border-brand/50 hover:bg-brand-soft/40 hover:text-brand-deeper dark:border-slate-700 dark:bg-slate-900 dark:text-amber-300 dark:hover:border-brand"
          >
            <Icon name={theme === "dark" ? "sun" : "moon"} className="h-4 w-4" />
          </button>

          <LangSwitch locale={locale} className="hidden sm:inline-flex" />

          <Link
            href={ctaHref}
            className="hidden min-h-[40px] items-center justify-center whitespace-nowrap rounded-xl bg-[#C94100] px-4 py-2 text-sm font-semibold text-white transition-colors duration-200 hover:bg-[#AD3700] sm:inline-flex"
          >
            {ctaLabel}
          </Link>

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-stone-200 bg-white text-mountain transition-colors hover:border-stone-300 dark:border-slate-700 dark:bg-slate-900 dark:text-white xl:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={menuLabel}
          >
            <Icon name={open ? "close" : "menu"} />
          </button>
        </div>
      </div>

      {/* Mobile / tablet hamburger drawer */}
      {open && (
        <div
          id="mobile-menu"
          role="dialog"
          aria-modal="true"
          aria-label={menuLabel}
          className="fixed inset-0 z-50 flex h-[100dvh] flex-col bg-white dark:bg-[#0B1322] xl:hidden"
        >
          <div className="mx-auto flex h-[70px] w-full max-w-[1280px] items-center justify-between border-b border-stone-200 px-4 dark:border-slate-800 sm:px-6">
            <BrandLogo logoUrl={logoUrl} siteName={siteName} dark={theme === "dark"} />
            <button
              ref={closeBtnRef}
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close menu"
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-stone-200 text-mountain dark:border-slate-700 dark:text-white"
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
                onClick={openSupportPanel}
                className="flex min-h-[52px] w-full items-center justify-between border-b border-stone-200 text-left text-base font-semibold text-mountain transition-colors hover:text-brand-deeper dark:border-slate-800 dark:text-slate-100"
              >
                {supportLabel}
                <Icon name="info" className="h-4 w-4 text-brand" />
              </button>

              <button
                type="button"
                onClick={openAgentPanel}
                className="flex min-h-[52px] w-full items-center justify-between border-b border-stone-200 text-left text-base font-semibold text-mountain transition-colors hover:text-brand-deeper dark:border-slate-800 dark:text-slate-100"
              >
                {agentLabel}
                <Icon name="headset" className="h-4 w-4 text-brand" />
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
              <div className="flex items-center justify-between border-t border-stone-100 pt-3 dark:border-slate-800">
                <span className="text-sm font-medium text-stone-600 dark:text-slate-300">
                  {isNe ? "थिम (लाइट / डार्क)" : "Appearance"}
                </span>
                <button
                  type="button"
                  onClick={toggleTheme}
                  className="inline-flex min-h-[38px] items-center gap-2 rounded-xl border border-stone-200 bg-white px-3.5 py-1.5 text-sm font-semibold text-mountain dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                >
                  <Icon name={theme === "dark" ? "sun" : "moon"} className="h-4 w-4" />
                  {theme === "dark" ? (isNe ? "लाइट मोड" : "Light mode") : isNe ? "डार्क मोड" : "Dark mode"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
