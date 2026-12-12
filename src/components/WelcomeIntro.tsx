"use client";

import { useCallback, useEffect, useState } from "react";
import type { Locale } from "@/lib/i18n";
import { Icon } from "./Icon";

const SEEN_KEY = "connect_intro_seen_v2";
const DURATION_MS = 3600;

type Props = {
  locale: Locale;
  siteName: string;
};

/**
 * Clean, minimal logo-only cinematic introduction featuring the official Connect emblem.
 * Runs ~3.6 seconds on first visit per session (skippable anytime via Skip / Escape / Explore Now)
 * and transitions smoothly into the main website.
 */
export function WelcomeIntro({ locale, siteName }: Props) {
  const [phase, setPhase] = useState<"hidden" | "open" | "closing">("hidden");
  const [runId, setRunId] = useState(0);

  const dismiss = useCallback(() => {
    try {
      sessionStorage.setItem(SEEN_KEY, "1");
    } catch {}
    setPhase((p) => (p === "open" ? "closing" : p));
  }, []);

  useEffect(() => {
    const force = new URLSearchParams(window.location.search).get("intro") === "1";
    let seen = false;
    try {
      seen = sessionStorage.getItem(SEEN_KEY) === "1";
    } catch {}
    if (!seen || force) {
      setPhase("open");
      setRunId((n) => n + 1);
    }

    const onReplay = () => {
      setPhase("open");
      setRunId((n) => n + 1);
    };
    window.addEventListener("connect:replay-intro", onReplay);
    return () => window.removeEventListener("connect:replay-intro", onReplay);
  }, []);

  useEffect(() => {
    if (phase !== "open") return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = window.setTimeout(dismiss, reduced ? 1800 : DURATION_MS);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.key === "Enter") dismiss();
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [phase, runId, dismiss]);

  useEffect(() => {
    if (phase !== "closing") return;
    document.body.style.overflow = "";
    const t = window.setTimeout(() => setPhase("hidden"), 650);
    return () => window.clearTimeout(t);
  }, [phase]);

  if (phase === "hidden") return null;

  const isNe = locale === "ne";
  const closing = phase === "closing";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={siteName}
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-between overflow-hidden bg-stone-950 text-white transition-all duration-700 ease-out ${
        closing ? "pointer-events-none scale-[1.03] opacity-0" : "scale-100 opacity-100"
      }`}
    >
      {/* Subtle architectural radial glow behind the logo */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute left-1/2 top-1/2 h-[30rem] w-[30rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand/20 blur-[120px]" />
      </div>

      {/* Top-right Skip button */}
      <div className="relative z-10 flex w-full max-w-6xl justify-end px-6 pt-6 sm:px-10 sm:pt-8">
        <button
          type="button"
          onClick={dismiss}
          className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-xs font-medium tracking-wider text-stone-300 backdrop-blur transition hover:border-white/30 hover:bg-white/10 hover:text-white"
        >
          {isNe ? "छोड्नुहोस्" : "Skip"}
          <Icon name="close" className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Minimalist Logo-Only Centerpiece */}
      <div className="relative z-10 flex flex-col items-center px-6 text-center">
        <div className="animate-fadeUp relative">
          <div className="absolute -inset-4 rounded-[2.5rem] bg-brand/25 blur-2xl" aria-hidden="true" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/connect-logo.png"
            alt={siteName}
            width={136}
            height={136}
            className="relative h-28 w-28 rounded-[24%] shadow-[0_24px_60px_-12px_rgba(242,84,0,0.55)] sm:h-36 sm:w-36"
          />
        </div>

        <p className="animate-fadeUp [animation-delay:180ms] mt-7 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
          {siteName}
        </p>

        {/* Sleek thin progress hairline */}
        <div className="mt-7 h-[2px] w-40 overflow-hidden rounded-full bg-white/15">
          <div key={runId} className="h-full origin-left rounded-full bg-gradient-to-r from-brand-light via-brand to-white" style={{ animation: `introBar ${DURATION_MS}ms linear forwards` }} />
        </div>

        <button
          type="button"
          onClick={dismiss}
          className="animate-fadeUp [animation-delay:320ms] group mt-8 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-6 py-2.5 text-sm font-semibold text-white backdrop-blur transition hover:border-brand hover:bg-brand"
        >
          {isNe ? "अन्वेषण गर्नुहोस्" : "Explore Now"}
          <Icon name="arrow" className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
        </button>
      </div>

      {/* Bottom spacer for optical balance */}
      <div className="h-12" aria-hidden="true" />
    </div>
  );
}

/** Small client button (used in the Footer) to replay the welcome intro on demand. */
export function ReplayIntroButton({ label }: { label: string }) {
  return (
    <button
      type="button"
      onClick={() => {
        window.scrollTo({ top: 0, behavior: "smooth" });
        window.dispatchEvent(new Event("connect:replay-intro"));
      }}
      className="text-sm text-stone-400 underline decoration-dotted underline-offset-4 transition hover:text-brand"
    >
      {label}
    </button>
  );
}
