"use client";

import { useEffect, useRef, useState } from "react";
import { siteConfig } from "@/config/site";
import type { Locale } from "@/lib/i18n";
import { AndroidGlyph, AppleGlyph, Icon, PlayGlyph } from "./Icon";

type Props = {
  locale: Locale;
  app?: "user" | "guide";
  src: string;
  mode: "TEST" | "LIVE";
  variant?: "brand" | "onBrand" | "dark";
  size?: "md" | "lg";
  align?: "start" | "center";
  /** Optional server-provided targets (when CMS database has published builds/store URLs) */
  hasDbAndroid?: boolean;
  hasDbIos?: boolean;
};

/**
 * Smart device-aware download control:
 *  - Detects Android / iOS / Desktop and highlights the matching platform
 *  - Reads config/site.ts (+ optional CMS build availability)
 *  - When an APK / TestFlight / Store URL is set → real download/redirect via `/go/<app>/<platform>?src=...`
 *  - When URL is empty → displays honest "APK coming soon" / "iOS coming soon" + inline "Notify me" capture
 */
export function SmartDownloadButtons({
  locale,
  app = "user",
  src,
  mode,
  variant = "brand",
  size = "lg",
  align = "start",
  hasDbAndroid = false,
  hasDbIos = false,
}: Props) {
  const isNe = locale === "ne";
  const cfg = siteConfig.apps[app];

  const hasAndroid = mode === "LIVE" ? Boolean(cfg.playStoreUrl || hasDbAndroid) : Boolean(cfg.apkUrl || hasDbAndroid);
  const hasIos = mode === "LIVE" ? Boolean(cfg.appStoreUrl || hasDbIos) : Boolean(cfg.testflightUrl || hasDbIos);

  const [device, setDevice] = useState<"android" | "ios" | "desktop">("desktop");
  const [notifyPlatform, setNotifyPlatform] = useState<"android" | "ios" | null>(null);
  const [status, setStatus] = useState<"idle" | "sending" | "ok" | "err">("idle");
  const startedAt = useRef(0);

  useEffect(() => {
    startedAt.current = Date.now();
    const ua = navigator.userAgent.toLowerCase();
    const isIpadOs = navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1;
    setDevice(/android/.test(ua) ? "android" : /iphone|ipad|ipod/.test(ua) || isIpadOs ? "ios" : "desktop");
  }, []);

  async function onNotifySubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("sending");
    const fd = new FormData(e.currentTarget);
    fd.set("app", cfg.nameEn);
    fd.set("platform", notifyPlatform || "android");
    fd.set("_t", String(Math.min(startedAt.current || Date.now() - 4000, Date.now() - 3500)));
    try {
      const res = await fetch("/api/forms/notify", { method: "POST", body: fd });
      const json = await res.json().catch(() => ({}));
      setStatus(res.ok && json.ok ? "ok" : "err");
    } catch {
      setStatus("err");
    }
  }

  const pad = size === "lg" ? "px-6 py-3.5" : "px-5 py-2.5 text-sm";
  const baseBtn =
    variant === "onBrand"
      ? "bg-white text-[#A83800] hover:bg-cream"
      : variant === "dark"
        ? "bg-mountain text-white hover:bg-mountain-deep"
        : "bg-[#C94100] text-white hover:bg-[#AD3700]";

  const recoLabel = isNe ? "तपाईंको फोनका लागि" : "For your device";
  const hrefFor = (p: "android" | "ios") => `/go/${app}/${p}?src=${encodeURIComponent(src)}`;

  const androidReady =
    mode === "LIVE" ? (
      <a
        href={hrefFor("android")}
        rel="nofollow"
        data-platform="android"
        data-reco={recoLabel}
        className="inline-flex min-h-[48px] items-center gap-3 rounded-xl border border-white/20 bg-black px-4 py-2 text-white shadow-card transition hover:-translate-y-0.5 hover:shadow-lift"
      >
        <PlayGlyph className="h-7 w-7" />
        <span className="text-left leading-tight">
          <span className="block text-[10px] font-medium uppercase tracking-wide opacity-80">Get it on</span>
          <span className="-mt-0.5 block text-base font-semibold">Google Play</span>
        </span>
      </a>
    ) : (
      <a href={hrefFor("android")} rel="nofollow" data-platform="android" data-reco={recoLabel} className={`btn ${pad} shadow-card ${baseBtn}`}>
        <AndroidGlyph className="h-5 w-5" />
        {isNe ? "APK डाउनलोड (बेटा)" : "Download APK (Beta)"}
      </a>
    );

  const iosReady =
    mode === "LIVE" ? (
      <a
        href={hrefFor("ios")}
        rel="nofollow"
        data-platform="ios"
        data-reco={recoLabel}
        className="inline-flex min-h-[48px] items-center gap-3 rounded-xl border border-white/20 bg-black px-4 py-2 text-white shadow-card transition hover:-translate-y-0.5 hover:shadow-lift"
      >
        <AppleGlyph className="h-7 w-7" />
        <span className="text-left leading-tight">
          <span className="block text-[10px] font-medium opacity-80">Download on the</span>
          <span className="-mt-0.5 block text-base font-semibold">App Store</span>
        </span>
      </a>
    ) : (
      <a href={hrefFor("ios")} rel="nofollow" data-platform="ios" data-reco={recoLabel} className={`btn ${pad} shadow-card ${baseBtn}`}>
        <AppleGlyph className="h-5 w-5" />
        {isNe ? "iOS बेटामा सहभागी हुनुहोस्" : "Join iOS Beta"}
      </a>
    );

  return (
    <div className={align === "center" ? "flex flex-col items-center" : ""}>
      <div data-device={device} className={`flex flex-wrap gap-3 ${align === "center" ? "justify-center" : ""}`}>
        {hasAndroid ? (
          androidReady
        ) : (
          <button
            type="button"
            onClick={() => {
              setNotifyPlatform("android");
              setStatus("idle");
            }}
            data-platform="android"
            data-reco={recoLabel}
            className={`btn ${pad} shadow-card ${baseBtn}`}
          >
            <AndroidGlyph className="h-5 w-5" />
            {isNe ? "APK छिट्टै आउँदैछ · सूचित गर्नुहोस्" : "APK coming soon · Notify me"}
          </button>
        )}

        {hasIos ? (
          iosReady
        ) : (
          <button
            type="button"
            onClick={() => {
              setNotifyPlatform("ios");
              setStatus("idle");
            }}
            data-platform="ios"
            data-reco={recoLabel}
            className={`btn ${pad} ${variant === "onBrand" ? "border border-white/35 bg-white/10 text-white hover:bg-white/20" : "btn-outline"}`}
          >
            <AppleGlyph className="h-5 w-5" />
            {isNe ? "iOS छिट्टै आउँदैछ" : "iOS coming soon"}
          </button>
        )}
      </div>

      {/* Inline Notify Me email capture when APK/iOS link is pending */}
      {notifyPlatform && (
        <div className="mt-4 w-full max-w-md rounded-2xl border border-stone-200 bg-white p-4 text-left text-stone-900 shadow-lift dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm font-bold">
              {isNe
                ? `${cfg.nameEn} (${notifyPlatform === "android" ? "Android APK" : "iOS"}) उपलब्ध हुनासाथ जानकारी पाउनुहोस्`
                : `Get notified when ${cfg.nameEn} (${notifyPlatform === "android" ? "Android APK" : "iOS"}) drops`}
            </p>
            <button type="button" onClick={() => setNotifyPlatform(null)} aria-label="Close" className="inline-flex h-8 w-8 items-center justify-center rounded-full hover:bg-stone-100 dark:hover:bg-slate-800">
              <Icon name="close" className="h-4 w-4" />
            </button>
          </div>
          {status === "ok" ? (
            <p className="mt-2.5 flex items-center gap-2 rounded-xl bg-emerald-50 px-3 py-2 text-sm font-semibold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
              <Icon name="checkCircle" className="h-4 w-4 shrink-0" />
              {isNe ? "दर्ता भयो! एप तयार हुनासाथ हामी इमेल पठाउँछौं।" : "You're on the list! We'll email you the moment the build is ready."}
            </p>
          ) : (
            <form onSubmit={onNotifySubmit} className="mt-3 flex flex-col gap-2 sm:flex-row">
              <input
                name="email"
                type="email"
                required
                autoComplete="email"
                placeholder={isNe ? "तपाईंको इमेल ठेगाना" : "you@example.com"}
                className="field flex-1 !py-2.5"
              />
              <button type="submit" disabled={status === "sending"} className="btn btn-primary shrink-0 !px-5 !py-2.5 text-sm">
                {status === "sending" ? (isNe ? "पठाउँदै…" : "Saving…") : isNe ? "सूचित गर्नुहोस्" : "Notify me"}
              </button>
            </form>
          )}
          {status === "err" && <p className="mt-2 text-xs font-medium text-red-600">{isNe ? "कृपया मान्य इमेल लेख्नुहोस्।" : "Please enter a valid email address."}</p>}
        </div>
      )}
    </div>
  );
}
