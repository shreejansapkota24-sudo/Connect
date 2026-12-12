import type { T } from "@/lib/content";
import type { Mode } from "@/lib/distribution";
import { AndroidGlyph, AppleGlyph, PlayGlyph } from "./Icon";
import { DeviceHighlight } from "./DeviceHighlight";

type Props = {
  t: T;
  mode: Mode;
  app?: "user" | "guide";
  /** where the click came from – shows up in analytics (hero, footer, cta, download-card ...) */
  src: string;
  variant?: "brand" | "onBrand" | "dark";
  size?: "md" | "lg";
  className?: string;
  align?: "start" | "center";
  showBetaNote?: boolean;
};

/**
 * The one download-button component used everywhere (hero, cards, footer, final CTA).
 * TEST mode → "Download APK (Beta)" / "Join iOS Beta".   LIVE mode → store badges.
 * Links always go through /go/<app>/<platform>, which resolves the real target from the admin settings.
 */
export function DownloadButtons({ t, mode, app = "user", src, variant = "brand", size = "lg", className = "", align = "start", showBetaNote = false }: Props) {
  const pad = size === "lg" ? "px-6 py-3.5" : "px-5 py-2.5";
  const hrefFor = (p: "android" | "ios") => `/go/${app}/${p}?src=${encodeURIComponent(src)}`;
  const reco = t("common.recommended");

  const testBtn =
    variant === "onBrand"
      ? "bg-white text-brand-deeper hover:bg-brand-soft"
      : variant === "dark"
        ? "bg-slate-900 text-white hover:bg-black"
        : "bg-brand text-white hover:bg-brand-dark";

  return (
    <div>
      <DeviceHighlight className={`flex flex-wrap gap-3 ${align === "center" ? "justify-center" : ""} ${className}`}>
        {mode === "TEST" ? (
          <>
            <a href={hrefFor("android")} rel="nofollow" data-platform="android" data-reco={reco} className={`btn ${pad} shadow-card ${testBtn}`}>
              <AndroidGlyph className="h-5 w-5" />
              {t("common.android.test")}
            </a>
            <a href={hrefFor("ios")} rel="nofollow" data-platform="ios" data-reco={reco} className={`btn ${pad} shadow-card ${testBtn}`}>
              <AppleGlyph className="h-5 w-5" />
              {t("common.ios.test")}
            </a>
          </>
        ) : (
          <>
            <a href={hrefFor("android")} rel="nofollow" data-platform="android" data-reco={reco} aria-label={t("common.android.live")} title={t("common.android.live")} className="inline-flex items-center gap-3 rounded-xl border border-white/20 bg-black px-4 py-2 text-white shadow-card transition hover:-translate-y-0.5 hover:shadow-lift active:scale-[0.97]">
              <PlayGlyph className="h-7 w-7" />
              <span className="text-left leading-tight">
                <span className="block text-[10px] font-medium uppercase tracking-wide opacity-80">Get it on</span>
                <span className="block text-lg font-semibold -mt-0.5">Google Play</span>
              </span>
            </a>
            <a href={hrefFor("ios")} rel="nofollow" data-platform="ios" data-reco={reco} aria-label={t("common.ios.live")} title={t("common.ios.live")} className="inline-flex items-center gap-3 rounded-xl border border-white/20 bg-black px-4 py-2 text-white shadow-card transition hover:-translate-y-0.5 hover:shadow-lift active:scale-[0.97]">
              <AppleGlyph className="h-7 w-7" />
              <span className="text-left leading-tight">
                <span className="block text-[10px] font-medium opacity-80">Download on the</span>
                <span className="block text-lg font-semibold -mt-0.5">App Store</span>
              </span>
            </a>
          </>
        )}
      </DeviceHighlight>
      {showBetaNote && mode === "TEST" && <p className={`mt-3 text-sm ${variant === "onBrand" ? "text-white/90" : "text-ink-mute"} ${align === "center" ? "text-center" : ""}`}>{t("common.betaNote")}</p>}
    </div>
  );
}
