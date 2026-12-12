"use client";

import { useEffect, useState } from "react";
import type { Locale } from "@/lib/i18n";

const SEEN_KEY = "connect_splash_v3";

/**
 * Non-skippable 1.5-second brand logo splash on first session visit.
 * Timeline:
 *  - 0.0–0.2s: background settles
 *  - 0.2–0.9s: Connect logo scales & fades in + mountain-line SVG draws underneath
 *  - 0.9–1.3s: brief hold
 *  - 1.3–1.5s: smooth fade + upward lift exit revealing the SSR page
 *  - Reduced motion: 0.4s simple fade
 *  - Failsafe: always removes itself by 2.5s max
 */
export function WelcomeIntro({ locale, siteName }: { locale: Locale; siteName: string }) {
  const [phase, setPhase] = useState<"idle" | "playing" | "exiting" | "done">("idle");
  const [reduced, setReduced] = useState(false);
  const [runId, setRunId] = useState(0);

  function startSplash() {
    const isReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setReduced(isReduced);
    setPhase("playing");
    setRunId((n) => n + 1);
    document.documentElement.removeAttribute("data-splash");
    document.body.style.overflow = "hidden";
  }

  useEffect(() => {
    const force = new URLSearchParams(window.location.search).get("intro") === "1";
    let seen = false;
    try {
      seen = sessionStorage.getItem(SEEN_KEY) === "1";
    } catch {}

    if (!seen || force) {
      startSplash();
    } else {
      document.documentElement.removeAttribute("data-splash");
      setPhase("done");
    }

    const onReplay = () => startSplash();
    window.addEventListener("connect:replay-intro", onReplay);
    return () => {
      window.removeEventListener("connect:replay-intro", onReplay);
      document.body.style.overflow = "";
    };
  }, []);

  useEffect(() => {
    if (phase !== "playing") return;
    const holdMs = reduced ? 200 : 1150;
    const exitDuration = reduced ? 200 : 220;

    const tExit = window.setTimeout(() => {
      setPhase("exiting");
      document.body.style.overflow = "";
      try {
        sessionStorage.setItem(SEEN_KEY, "1");
      } catch {}
    }, holdMs);

    const tDone = window.setTimeout(() => {
      setPhase("done");
      document.documentElement.removeAttribute("data-splash");
      document.body.style.overflow = "";
    }, holdMs + exitDuration);

    // Hard 2.5s failsafe
    const tFail = window.setTimeout(() => {
      setPhase("done");
      document.documentElement.removeAttribute("data-splash");
      document.body.style.overflow = "";
    }, 2500);

    return () => {
      window.clearTimeout(tExit);
      window.clearTimeout(tDone);
      window.clearTimeout(tFail);
    };
  }, [phase, runId, reduced]);

  if (phase === "done" || phase === "idle") return null;

  const exiting = phase === "exiting";

  return (
    <div
      role="presentation"
      aria-hidden="true"
      className={`fixed inset-0 z-[100] flex h-[100dvh] w-full flex-col items-center justify-center overflow-hidden bg-mountain text-white transition-all will-change-[transform,opacity] ${
        reduced ? "duration-200" : "duration-300 ease-out"
      } ${exiting ? "pointer-events-none -translate-y-4 opacity-0" : "pointer-events-auto translate-y-0 opacity-100"}`}
    >
      {/* Subtle ambient glow */}
      <div className="pointer-events-none absolute h-80 w-80 rounded-full bg-brand/20 blur-[90px]" />

      {/* Logo + drawing mountain-line SVG */}
      <div key={runId} className={`relative flex flex-col items-center ${reduced ? "" : "animate-splashLogo"}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/connect-logo.png"
          alt={siteName}
          width={112}
          height={112}
          fetchPriority="high"
          className="h-24 w-24 rounded-[24%] shadow-[0_20px_50px_-12px_rgba(242,84,0,0.55)] sm:h-28 sm:w-28"
        />
        <span className="mt-4 font-display text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
          {locale === "ne" ? "Connect" : siteName}
        </span>

        {/* Subtle Himalayan mountain-line SVG drawing under the logo */}
        <svg viewBox="0 0 240 32" width="180" height="24" fill="none" className="mt-3 overflow-visible">
          <path
            d="M4 28 L46 14 L72 22 L116 4 L148 20 L182 9 L212 22 L236 28"
            stroke="#F25400"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray="360"
            strokeDashoffset={reduced ? "0" : "360"}
            className={reduced ? "" : "animate-drawLine"}
          />
        </svg>
      </div>
    </div>
  );
}

/** Replays the 1.5s splash intro on demand (used in the footer). */
export function ReplayIntroButton({ label }: { label: string }) {
  return (
    <button
      type="button"
      onClick={() => {
        window.scrollTo({ top: 0, behavior: "smooth" });
        window.dispatchEvent(new Event("connect:replay-intro"));
      }}
      className="min-h-[44px] text-sm text-stone-400 underline decoration-dotted underline-offset-4 transition hover:text-brand"
    >
      {label}
    </button>
  );
}
