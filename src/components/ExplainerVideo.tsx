"use client";

import { useEffect, useState } from "react";
import { siteConfig } from "@/config/site";
import type { Locale } from "@/lib/i18n";
import { Icon } from "./Icon";

function youtubeEmbedUrl(url: string): string | null {
  if (!url) return null;
  const m = /(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([\w-]{11})/.exec(url);
  return m ? `https://www.youtube-nocookie.com/embed/${m[1]}?rel=0&autoplay=1` : null;
}

/**
 * Lazy-loaded "Introducing Connect" 60-second explainer video player.
 * Driven completely by config/site.ts (`video.*`).
 *  - Poster-first with tap-to-play (`preload="none"`) to preserve mobile data & LCP
 *  - Uses 720p mobile source on screens < 768px and 1080p + WebM on desktop
 *  - Supports English & Nepali WebVTT captions and future YouTube swap-in
 */
export function ExplainerVideo({ locale }: { locale: Locale }) {
  const isNe = locale === "ne";
  const [playing, setPlaying] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const { video } = siteConfig;
  const yt = youtubeEmbedUrl(video.youtubeUrl);

  useEffect(() => {
    setIsMobile(window.innerWidth < 768);
  }, []);

  return (
    <div className="mx-auto max-w-5xl">
      <div className="relative aspect-video w-full overflow-hidden rounded-3xl border border-stone-200/80 bg-mountain shadow-lift dark:border-slate-800 sm:rounded-4xl">
        {!playing ? (
          <button
            type="button"
            onClick={() => setPlaying(true)}
            className="group relative block h-full w-full text-left focus:outline-none"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={video.poster}
              alt={isNe ? "Connect परिचय भिडियो" : "Introducing Connect explainer video"}
              width={1280}
              height={720}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-mountain/80 via-mountain/25 to-transparent" />

            {/* Play pill button */}
            <div className="absolute inset-0 flex flex-col items-center justify-center px-4 text-center">
              <span className="inline-flex h-20 w-20 items-center justify-center rounded-full bg-brand text-white shadow-[0_0_0_10px_rgba(242,84,0,0.28)] transition duration-300 group-hover:scale-110 sm:h-24 sm:w-24">
                <Icon name="play" className="ml-1 h-9 w-9 fill-current sm:h-10 sm:w-10" />
              </span>
              <span className="mt-4 rounded-full bg-black/55 px-4 py-1.5 text-xs font-bold tracking-wide text-white backdrop-blur-md sm:text-sm">
                {isNe ? "६० सेकेन्डमा Connect बुझ्नुहोस् · साउन्ड बिना पनि स्पष्ट" : "Watch 60-second walkthrough · Captions included"}
              </span>
            </div>
          </button>
        ) : yt ? (
          <iframe
            src={yt}
            title={isNe ? "Connect परिचय भिडियो" : "Introducing Connect"}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="h-full w-full border-0"
          />
        ) : (
          <video
            controls
            autoPlay
            playsInline
            preload="none"
            poster={video.poster}
            className="h-full w-full bg-mountain object-contain"
          >
            {isMobile ? (
              <>
                <source src={video.mobileSrc} type="video/mp4" />
                <source src={video.webm} type="video/webm" />
              </>
            ) : (
              <>
                <source src={video.src} type="video/mp4" />
                <source src={video.webm} type="video/webm" />
              </>
            )}
            <track kind="captions" src={video.captionsEn} srcLang="en" label="English" default={locale === "en"} />
            <track kind="captions" src={video.captionsNe} srcLang="ne" label="नेपाली" default={locale === "ne"} />
          </video>
        )}
      </div>

      {video.comingSoon && (
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-brand/25 bg-brand-soft px-4 py-1.5 text-xs font-bold text-brand-deeper dark:border-brand/40 dark:bg-brand/15 dark:text-orange-300">
            <Icon name="sparkles" className="h-3.5 w-3.5" />
            {isNe ? video.badgeNe : video.badgeEn}
          </span>
        </div>
      )}
    </div>
  );
}
