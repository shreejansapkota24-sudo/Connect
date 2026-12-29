"use client";

import { useState } from "react";
import { siteConfig } from "@/config/site";
import type { Locale } from "@/lib/i18n";
import { Icon } from "./Icon";

function youtubeEmbedUrl(url: string): string | null {
  if (!url) return null;
  const m = /(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([\w-]{11})/.exec(url);
  return m ? `https://www.youtube-nocookie.com/embed/${m[1]}?rel=0&autoplay=1` : null;
}

/**
 * Dual-language "Introducing Connect" 60-second narrated explainer video player.
 * Includes a 1-click English / नेपाली video switcher (defaults to current page locale),
 * plays with full neural voiceover + soft ambient music, lazy-loaded poster-first (`preload="none"`).
 */
export function ExplainerVideo({ locale }: { locale: Locale }) {
  const isNe = locale === "ne";
  const [videoLang, setVideoLang] = useState<"en" | "ne">(locale);
  const [playing, setPlaying] = useState(false);

  const { video } = siteConfig;
  const yt = youtubeEmbedUrl(video.youtubeUrl);
  const active = videoLang === "ne" ? video.ne : video.en;

  function switchLang(next: "en" | "ne") {
    setVideoLang(next);
    setPlaying(false);
  }

  return (
    <div className="mx-auto max-w-4xl">
      {/* Clean English / Nepali video toggle */}
      <div className="mb-4 flex flex-wrap items-center justify-center gap-2">
        <div className="inline-flex rounded-xl border border-stone-200 bg-white p-1 dark:border-slate-700 dark:bg-slate-900" role="group" aria-label="Video language">
          <button
            type="button"
            onClick={() => switchLang("en")}
            aria-pressed={videoLang === "en"}
            className={`min-h-[38px] rounded-lg px-4 py-1.5 text-xs font-semibold transition sm:text-sm ${
              videoLang === "en" ? "bg-mountain text-white dark:bg-brand" : "text-stone-700 hover:text-mountain dark:text-slate-300"
            }`}
          >
            English Video (Audio)
          </button>
          <button
            type="button"
            onClick={() => switchLang("ne")}
            aria-pressed={videoLang === "ne"}
            className={`min-h-[38px] rounded-lg px-4 py-1.5 text-xs font-semibold transition sm:text-sm ${
              videoLang === "ne" ? "bg-mountain text-white dark:bg-brand" : "text-stone-700 hover:text-mountain dark:text-slate-300"
            }`}
          >
            नेपाली भिडियो (अडियो)
          </button>
        </div>
      </div>

      {/* Clean rounded 16:9 video player */}
      <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-stone-200 bg-mountain dark:border-slate-800">
        {!playing ? (
          <button
            type="button"
            onClick={() => setPlaying(true)}
            className="group relative block h-full w-full text-left focus:outline-none"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={active.poster}
              alt={videoLang === "ne" ? "Connect परिचय भिडियो (नेपाली)" : "Introducing Connect explainer video (English)"}
              width={1280}
              height={720}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-mountain/75 via-mountain/20 to-transparent" />

            <div className="absolute inset-0 flex flex-col items-center justify-center px-4 text-center">
              <span className="inline-flex h-18 w-18 items-center justify-center rounded-full bg-brand p-5 text-white shadow-[0_0_0_8px_rgba(242,84,0,0.28)] transition duration-300 group-hover:scale-105 sm:h-20 sm:w-20">
                <Icon name="play" className="ml-1 h-8 w-8 fill-current" />
              </span>
              <span className="mt-4 rounded-full bg-black/65 px-4 py-1.5 text-xs font-semibold text-white backdrop-blur-md sm:text-sm">
                {videoLang === "ne"
                  ? `नेपाली अडियोसहित प्ले गर्नुहोस् (${active.durationLabel})`
                  : `Play with English narration (${active.durationLabel})`}
              </span>
            </div>
          </button>
        ) : yt ? (
          <iframe
            src={yt}
            title="Introducing Connect"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="h-full w-full border-0"
          />
        ) : (
          <video
            key={videoLang}
            controls
            autoPlay
            playsInline
            preload="none"
            poster={active.poster}
            className="h-full w-full bg-mountain object-contain"
          >
            <source src={active.src} type="video/mp4" />
            <track kind="captions" src={video.captionsEn} srcLang="en" label="English" default={videoLang === "en"} />
            <track kind="captions" src={video.captionsNe} srcLang="ne" label="नेपाली" default={videoLang === "ne"} />
          </video>
        )}
      </div>

      {video.comingSoon ? (
        <p className="mt-3.5 text-center text-xs font-semibold text-stone-700 dark:text-slate-300">
          {isNe ? video.badgeNe : video.badgeEn}
        </p>
      ) : (
        <p className="mt-3.5 text-center text-xs font-medium text-stone-600 dark:text-slate-400">
          {isNe
            ? "Connect Tourist Android बेटा APK गाइड · अहिले /download बाट डाउनलोड गरी परीक्षण गर्नुहोस्।"
            : "Connect Tourist Android Beta APK walkthrough · Download and test now at /download."}
        </p>
      )}
    </div>
  );
}
