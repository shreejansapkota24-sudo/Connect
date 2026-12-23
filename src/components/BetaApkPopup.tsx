"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Download, X } from "lucide-react";
import { siteConfig } from "@/config/site";
import { href, type Locale } from "@/lib/i18n";
import { AndroidGlyph, Icon } from "./Icon";

const POPUP_SEEN_KEY = "connect_apk_popup_v1";
const INTRO_SEEN_KEY = "connect_intro_v5";

/**
 * Opening modal announcing that Connect User and Connect Guide beta testing APKs are ready to download.
 *  - Waits for WelcomeIntro to finish on first visit so overlays never clash.
 *  - Shown once per browser session (and skipped on /download or /beta).
 *  - Dismissible via Close (X), "Continue to website", backdrop click, or Escape key.
 */
export function BetaApkPopup({ locale }: { locale: Locale }) {
  const pathname = usePathname() || "/";
  const [open, setOpen] = useState(false);

  const hasUserApk = Boolean(siteConfig.apps.user.apkUrl);
  const hasGuideApk = Boolean(siteConfig.apps.guide.apkUrl);
  const hasAnyApk = hasUserApk || hasGuideApk;
  const isNe = locale === "ne";

  function dismiss() {
    setOpen(false);
    try {
      sessionStorage.setItem(POPUP_SEEN_KEY, "1");
    } catch {
      // Ignore storage error
    }
  }

  useEffect(() => {
    if (!hasAnyApk) return;
    if (/\/(download|beta)(\/|$)/.test(pathname)) return;

    let alreadyShown = false;
    let introDone = false;
    try {
      alreadyShown = sessionStorage.getItem(POPUP_SEEN_KEY) === "1";
      introDone = sessionStorage.getItem(INTRO_SEEN_KEY) === "1";
    } catch {
      // Proceed safely
    }

    if (alreadyShown) return;

    // Wait cleanly after WelcomeIntro (2.2s + 0.45s exit) on first visit; 700ms if intro was already seen
    const delay = introDone ? 700 : 2850;
    const timer = window.setTimeout(() => setOpen(true), delay);
    return () => window.clearTimeout(timer);
  }, [hasAnyApk, pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") dismiss();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  if (!open || !hasAnyApk) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="beta-apk-popup-title"
      className="fixed inset-0 z-[80] flex items-center justify-center bg-mountain-deep/65 p-4 backdrop-blur-[2px] animate-fadeUp"
      onClick={dismiss}
    >
      <div
        className="relative w-full max-w-md overflow-hidden rounded-3xl border border-stone-200 bg-white p-6 text-mountain shadow-[0_30px_80px_-20px_rgba(9,21,39,0.55)] dark:border-slate-700 dark:bg-[#0F1B2E] dark:text-white sm:p-7"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close button */}
        <button
          type="button"
          onClick={dismiss}
          aria-label={isNe ? "बन्द गर्नुहोस्" : "Close popup"}
          className="absolute right-4 top-4 inline-flex h-9 w-9 items-center justify-center rounded-full border border-stone-200 text-stone-600 transition hover:bg-stone-100 hover:text-mountain dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Brand + badge */}
        <div className="flex items-center gap-3 pr-8">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-stone-200 bg-white p-2 shadow-sm dark:border-slate-700">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/connect-logo.png" alt="Connect" className="h-full w-full object-contain" />
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-soft px-3 py-1 text-xs font-bold uppercase tracking-wider text-brand-deeper dark:bg-brand/20 dark:text-orange-300">
            <span className="h-2 w-2 rounded-full bg-emerald-500" aria-hidden="true" />
            {isNe ? "बेटा परीक्षण उपलब्ध" : "Beta Testing Live"}
          </span>
        </div>

        <h2 id="beta-apk-popup-title" className="mt-5 font-display text-2xl font-extrabold leading-tight tracking-tight text-mountain dark:text-white">
          {isNe ? "Connect परीक्षण APK उपलब्ध छ!" : "Connect Testing APK is Available!"}
        </h2>

        <p className="mt-2.5 text-sm leading-relaxed text-ink-soft sm:text-[15px]">
          {isNe
            ? "हाम्रा Android बेटा परीक्षण APK हरू तयार छन्। तल क्लिक गरेर Connect User वा Connect Guide डाउनलोड गरी परीक्षण गर्नुहोस्।"
            : "Our Android beta testing APKs are ready. Click below to download Connect User or Connect Guide and try the app now."}
        </p>

        {/* Direct APK Download Buttons */}
        <div className="mt-6 space-y-3">
          {hasUserApk && (
            <a
              href="/go/user/android?src=popup"
              rel="nofollow"
              onClick={dismiss}
              className="flex min-h-[50px] w-full items-center justify-between gap-3 rounded-xl bg-[#C94100] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#AD3700]"
            >
              <span className="flex items-center gap-2.5">
                <AndroidGlyph className="h-5 w-5 shrink-0" />
                <span className="text-left">
                  <span className="block leading-tight">{isNe ? "Connect User APK डाउनलोड" : "Download Connect User APK"}</span>
                  <span className="block text-[11px] font-medium text-white/80">{isNe ? "यात्रु एप (Android बेटा)" : "For travellers (Android beta)"}</span>
                </span>
              </span>
              <Download className="h-4 w-4 shrink-0" />
            </a>
          )}

          {hasGuideApk && (
            <a
              href="/go/guide/android?src=popup"
              rel="nofollow"
              onClick={dismiss}
              className="flex min-h-[50px] w-full items-center justify-between gap-3 rounded-xl bg-mountain px-4 py-3 text-sm font-semibold text-white transition hover:bg-mountain-deep dark:bg-slate-800 dark:hover:bg-slate-700"
            >
              <span className="flex items-center gap-2.5">
                <AndroidGlyph className="h-5 w-5 shrink-0" />
                <span className="text-left">
                  <span className="block leading-tight">{isNe ? "Connect Guide APK डाउनलोड" : "Download Connect Guide APK"}</span>
                  <span className="block text-[11px] font-medium text-white/75">{isNe ? "स्थानीय गाइड एप (Android बेटा)" : "For local guides (Android beta)"}</span>
                </span>
              </span>
              <Download className="h-4 w-4 shrink-0" />
            </a>
          )}
        </div>

        {/* Footer links */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-stone-200 pt-4 text-xs dark:border-slate-800">
          <Link
            href={href(locale, "/download")}
            onClick={dismiss}
            className="inline-flex items-center gap-1 font-semibold text-brand-deeper hover:underline dark:text-orange-300"
          >
            {isNe ? "इन्स्टल गर्ने तरिका र विवरण" : "Install steps & details"}
            <Icon name="arrow" className="h-3.5 w-3.5" />
          </Link>
          <button
            type="button"
            onClick={dismiss}
            className="font-semibold text-stone-600 transition hover:text-mountain dark:text-slate-300 dark:hover:text-white"
          >
            {isNe ? "वेबसाइटमा जानुहोस्" : "Continue to website"}
          </button>
        </div>
      </div>
    </div>
  );
}
