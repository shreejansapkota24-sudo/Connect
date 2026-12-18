"use client";

import { useEffect, useRef, useState } from "react";
import type { Locale } from "@/lib/i18n";

const SEEN_KEY = "connect_splash_v4";

/**
 * Full-screen landscape animated Connect logo splash on first session visit.
 * Plays /video/intro-logo-landscape.mp4 seamlessly on a matching pure-white canvas,
 * exits with a smooth fade once the line-drawing animation completes, respects
 * prefers-reduced-motion, and always removes itself via a hard failsafe timeout.
 */
export function WelcomeIntro({ locale, siteName }: { locale: Locale; siteName: string }) {
  const [phase, setPhase] = useState<"idle" | "playing" | "exiting" | "done">("idle");
  const [reduced, setReduced] = useState(false);
  const [runId, setRunId] = useState(0);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const exitingRef = useRef(false);

  function finishSplash() {
    if (exitingRef.current) return;
    exitingRef.current = true;
    setPhase("exiting");
    document.body.style.overflow = "";
    try {
      sessionStorage.setItem(SEEN_KEY, "1");
    } catch {}
    window.setTimeout(() => {
      setPhase("done");
      document.documentElement.removeAttribute("data-splash");
      document.body.style.overflow = "";
    }, 360);
  }

  function startSplash() {
    const isReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    exitingRef.current = false;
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

    if (reduced) {
      const t = window.setTimeout(finishSplash, 450);
      return () => window.clearTimeout(t);
    }

    const v = videoRef.current;
    if (v) {
      v.currentTime = 0;
      const p = v.play();
      if (p && typeof p.catch === "function") {
        p.catch(() => {
          // If autoplay is blocked by strict browser policy, show poster briefly then exit cleanly
          window.setTimeout(finishSplash, 1400);
        });
      }
    }

    // Hard 5.2s failsafe (video itself is 4.03s) so splash can never stall
    const tFail = window.setTimeout(finishSplash, 5200);
    return () => window.clearTimeout(tFail);
  }, [phase, runId, reduced]);

  if (phase === "done" || phase === "idle") return null;

  const exiting = phase === "exiting";

  return (
    <div
      role="presentation"
      aria-hidden="true"
      className={`fixed inset-0 z-[100] flex h-[100dvh] w-full flex-col items-center justify-center overflow-hidden bg-white transition-all will-change-[transform,opacity] ${
        reduced ? "duration-200" : "duration-350 ease-out"
      } ${exiting ? "pointer-events-none scale-[1.02] opacity-0" : "pointer-events-auto scale-100 opacity-100"}`}
    >
      {reduced ? (
        <div className="flex flex-col items-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/connect-logo.png" alt={siteName} width={116} height={116} className="h-28 w-28 object-contain" />
          <span className="mt-3 font-display text-2xl font-extrabold tracking-tight text-mountain">
            {locale === "ne" ? "Connect" : siteName}
          </span>
        </div>
      ) : (
        <div key={runId} className="relative flex h-full w-full items-center justify-center bg-white">
          <video
            ref={videoRef}
            autoPlay
            muted
            playsInline
            preload="auto"
            poster="/video/intro-logo-poster.jpg"
            onEnded={finishSplash}
            onError={() => window.setTimeout(finishSplash, 900)}
            className="max-h-[100dvh] w-full max-w-[1280px] aspect-video object-contain"
          >
            <source src="/video/intro-logo-landscape.mp4" type="video/mp4" />
          </video>
        </div>
      )}
    </div>
  );
}

/** Replays the landscape animated logo intro on demand (used in the footer). */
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
