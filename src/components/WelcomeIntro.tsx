"use client";

import { useEffect, useState } from "react";
import type { Locale } from "@/lib/i18n";

const SEEN_KEY = "connect_intro_v5";

/**
 * Clean, skippable, non-blocking 2.4-second opening animation on the Connect navy background:
 *  - Plays once per browser session (or when ?intro=1 is passed)
 *  - Connect logo fades & scales in cleanly with a subtle orange glow and expanding hairline accent
 *  - Skippable via Skip button, clicking anywhere, or pressing Escape
 *  - Never blocks page rendering or scroll, fading smoothly into the homepage
 */
export function WelcomeIntro({ locale, siteName }: { locale: Locale; siteName: string }) {
  const [state, setState] = useState<"hidden" | "show" | "exiting">("hidden");
  const isNe = locale === "ne";

  function dismiss() {
    setState((prev) => (prev === "hidden" ? "hidden" : "exiting"));
    try {
      sessionStorage.setItem(SEEN_KEY, "1");
    } catch {}
    window.setTimeout(() => setState("hidden"), 450);
  }

  useEffect(() => {
    const force = new URLSearchParams(window.location.search).get("intro") === "1";
    let seen = false;
    try {
      seen = sessionStorage.getItem(SEEN_KEY) === "1";
    } catch {}

    if (seen && !force) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setState("show");

    const tExit = window.setTimeout(dismiss, reduced ? 450 : 2200);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") dismiss();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(tExit);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  if (state === "hidden") return null;

  const exiting = state === "exiting";

  return (
    <div
      role="presentation"
      onClick={dismiss}
      className={`fixed inset-0 z-[90] flex h-[100dvh] w-full flex-col items-center justify-center bg-mountain px-6 text-white transition-opacity duration-500 ease-out ${
        exiting ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
    >
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          dismiss();
        }}
        className="absolute right-5 top-5 rounded-xl border border-white/20 bg-white/5 px-4 py-2 text-xs font-semibold text-white transition hover:bg-white/15 sm:right-8 sm:top-6"
      >
        {isNe ? "छोड्नुहोस्" : "Skip"}
      </button>

      <div className="relative flex flex-col items-center text-center animate-splashLogo">
        <div className="pointer-events-none absolute -top-6 h-40 w-40 rounded-full bg-brand/20 blur-3xl" aria-hidden="true" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/connect-logo.png"
          alt={siteName}
          width={96}
          height={96}
          className="relative h-20 w-20 object-contain sm:h-24 sm:w-24"
        />
        <span className="relative mt-4 font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
          Connect
        </span>
        <span className="relative mt-3 block h-[3px] w-20 rounded-full bg-brand" aria-hidden="true" />
        <p className="relative mt-3 text-sm font-medium text-slate-200">
          {isNe ? "नेपालभरका प्रमाणित स्थानीय गाइड" : "Verified local guides across Nepal"}
        </p>
      </div>
    </div>
  );
}
