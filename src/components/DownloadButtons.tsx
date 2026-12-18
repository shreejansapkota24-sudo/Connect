import type { T } from "@/lib/content";
import type { Mode } from "@/lib/distribution";
import type { Locale } from "@/lib/i18n";
import { SmartDownloadButtons } from "./SmartDownloadButtons";

type Props = {
  t: T;
  locale?: Locale;
  mode: Mode;
  app?: "user" | "guide";
  src: string;
  variant?: "brand" | "onBrand" | "dark";
  size?: "md" | "lg";
  className?: string;
  align?: "start" | "center";
  showBetaNote?: boolean;
  hasDbAndroid?: boolean;
  hasDbIos?: boolean;
};

/** Wrapper around SmartDownloadButtons so every existing page automatically gets smart APK/coming-soon/Notify-me behaviour. */
export function DownloadButtons({ t, locale, mode, app = "user", src, variant = "brand", size = "lg", className = "", align = "start", showBetaNote = false, hasDbAndroid, hasDbIos }: Props) {
  const inferredLocale: Locale = locale ?? (t("common.nav.download") === "डाउनलोड" ? "ne" : "en");
  return (
    <div className={className}>
      <SmartDownloadButtons
        locale={inferredLocale}
        app={app}
        src={src}
        mode={mode}
        variant={variant}
        size={size}
        align={align}
        hasDbAndroid={hasDbAndroid}
        hasDbIos={hasDbIos}
      />
      {showBetaNote && mode === "TEST" && (
        <p className={`mt-3 text-sm font-medium ${variant === "onBrand" ? "text-white" : "text-stone-700 dark:text-slate-300"} ${align === "center" ? "text-center" : ""}`}>{t("common.betaNote")}</p>
      )}
    </div>
  );
}
