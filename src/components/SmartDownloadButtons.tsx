"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { siteConfig } from "@/config/site";
import { href, type Locale } from "@/lib/i18n";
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
  /** Optional dominant launch layout used in Hero/FinalCta (collapses scattered pre-launch buttons) */
  launchSecondaryHref?: string;
  launchSecondaryLabel?: string;
};

/**
 * Smart device-aware download control:
 *  - When real APK / TestFlight / Store URLs are configured, shows direct download / store buttons.
 *  - When pre-launch (URLs empty) and `launchSecondaryHref` is provided, shows ONE dominant
 *    "Join the launch list" primary CTA + ONE clean secondary link (reduces scattered CTAs).
 *  - Otherwise (Download page, Footer, Guide banner), shows clean platform notify buttons.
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
  launchSecondaryHref,
  launchSecondaryLabel,
}: Props) {
  const isNe = locale === "ne";
  const cfg = siteConfig.apps[app];

  const hasAndroid = mode === "LIVE" ? Boolean(cfg.playStoreUrl || hasDbAndroid) : Boolean(cfg.apkUrl || hasDbAndroid);
  const hasIos = mode === "LIVE" ? Boolean(cfg.appStoreUrl || hasDbIos) : Boolean(cfg.testflightUrl || hasDbIos);
  const hasAnyBuild = hasAndroid || hasIos;

  const [device, setDevice] = useState<"android" | "ios" | "desktop">("desktop");
  const [notifyPlatform, setNotifyPlatform] = useState<"android" | "ios" | "both" | null>(null);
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
    fd.set("platform", notifyPlatform === "both" ? "android-ios" : notifyPlatform || "android");
    fd.set("_t", String(Math.min(startedAt.current || Date.now() - 4000, Date.now() - 3500)));
    try {
      const res = await fetch("/api/forms/notify", { method: "POST", body: fd });
      const json = await res.json().catch(() => ({}));
      setStatus(res.ok && json.ok ? "ok" : "err");
    } catch {
      setStatus("err");
    }
  }

  const pad = size === "lg" ? "px-6 py-3.5" : "px-4 py-2.5 text-sm";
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
      <a href={hrefFor("android")} rel="nofollow" data-platform="android" data-reco={recoLabel} className={`btn ${pad} ${baseBtn}`}>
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
        className="inline-flex min-h-[48px] items-center gap-3 rounded-xl border border-white/20 bg-black px-4 py-2 text-white transition hover:bg-stone-900"
      >
        <AppleGlyph className="h-7 w-7" />
        <span className="text-left leading-tight">
          <span className="block text-[10px] font-medium opacity-80">Download on the</span>
          <span className="-mt-0.5 block text-base font-semibold">App Store</span>
        </span>
      </a>
    ) : (
      <a href={hrefFor("ios")} rel="nofollow" data-platform="ios" data-reco={recoLabel} className={`btn ${pad} ${baseBtn}`}>
        <AppleGlyph className="h-5 w-5" />
        {isNe ? "iOS बेटामा सहभागी हुनुहोस्" : "Join iOS Beta"}
      </a>
    );

  const isCollapsedLaunchMode = !hasAnyBuild && Boolean(launchSecondaryHref);

  return (
    <div className={align === "center" ? "flex flex-col items-center" : ""}>
      {isCollapsedLaunchMode ? (
        <div className={`flex flex-wrap items-center gap-3 ${align === "center" ? "justify-center" : ""}`}>
          <button
            type="button"
            onClick={() => {
              setNotifyPlatform("both");
              setStatus("idle");
            }}
            className={`btn ${pad} ${baseBtn} shadow-glow`}
          >
            {isNe ? "लन्च सूचीमा जोडिनुहोस्" : "Join the launch list"}
            <Icon name="arrow" className="h-4 w-4" />
          </button>

          {launchSecondaryHref && (
            <Link
              href={launchSecondaryHref.startsWith("#") ? launchSecondaryHref : href(locale, launchSecondaryHref)}
              className={`btn ${pad} ${
                variant === "onBrand" || variant === "dark"
                  ? "border border-white/30 bg-white/10 text-white hover:bg-white/20"
                  : "btn-outline"
              }`}
            >
              {launchSecondaryLabel || (isNe ? "एप झलक हेर्नुहोस्" : "Preview the app")}
            </Link>
          )}
        </div>
      ) : (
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
              className={`btn ${pad} ${baseBtn}`}
            >
              <AndroidGlyph className="h-4 w-4" />
              {isNe ? "Android लन्च सूचना" : "Notify me for Android"}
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
              className={`btn ${pad} ${variant === "onBrand" || variant === "dark" ? "border border-white/30 bg-white/10 text-white hover:bg-white/20" : "btn-outline"}`}
            >
              <AppleGlyph className="h-4 w-4" />
              {isNe ? "iOS लन्च सूचना" : "Notify me for iOS"}
            </button>
          )}
        </div>
      )}

      {/* Inline Notify Me email capture */}
      {notifyPlatform && (
        <div className="mt-4 w-full max-w-md rounded-2xl border border-stone-200 bg-white p-4 text-left text-stone-900 shadow-lift dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm font-semibold">
              {notifyPlatform === "both"
                ? isNe
                  ? `${cfg.nameEn} Android र iOS मा आउनासाथ थाहा पाउनुहोस्`
                  : `Be first to know when ${cfg.nameEn} launches on Android and iOS`
                : isNe
                  ? `${cfg.nameEn} (${notifyPlatform === "android" ? "Android" : "iOS"}) उपलब्ध हुनासाथ जानकारी पाउनुहोस्`
                  : `Get notified when ${cfg.nameEn} (${notifyPlatform === "android" ? "Android" : "iOS"}) is ready`}
            </p>
            <button
              type="button"
              onClick={() => setNotifyPlatform(null)}
              aria-label="Close notification form"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full hover:bg-stone-100 dark:hover:bg-slate-800"
            >
              <Icon name="close" className="h-4 w-4" />
            </button>
          </div>
          {status === "ok" ? (
            <p className="mt-2.5 flex items-center gap-2 rounded-xl bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
              <Icon name="checkCircle" className="h-4 w-4 shrink-0" />
              {isNe ? "दर्ता भयो! एप तयार हुनासाथ हामी इमेल पठाउँछौं।" : "You are on the list. We will email you as soon as the app is ready."}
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
                {status === "sending" ? (isNe ? "पठाउँदै..." : "Saving...") : isNe ? "जोडिनुहोस्" : "Notify me"}
              </button>
            </form>
          )}
          {status === "err" && <p className="mt-2 text-xs font-medium text-red-600">{isNe ? "कृपया मान्य इमेल लेख्नुहोस्।" : "Please enter a valid email address."}</p>}
        </div>
      )}
    </div>
  );
}
