"use client";

import Link from "next/link";
import { useState } from "react";
import { href, type Locale } from "@/lib/i18n";
import { Icon } from "./Icon";

/**
 * Interactive dual-app preview using generated placeholder screenshots in /public/screenshots/
 * and a unique demo persona (Nima Lama) so names are never repeated across sections.
 */
export function AppShowcase({ locale }: { locale: Locale }) {
  const [view, setView] = useState<"user" | "guide">("user");
  const isNe = locale === "ne";

  return (
    <div id="app-preview" className="mt-14 scroll-mt-24 overflow-hidden rounded-2xl border border-stone-200 bg-white p-6 dark:border-slate-800 dark:bg-[#101C30] sm:p-10">
      <div className="grid items-center gap-10 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <span className="eyebrow">
            <Icon name="smartphone" className="h-3.5 w-3.5" />
            {isNe ? "एपको झलक" : "App Preview"}
          </span>
          <h3 className="mt-4 text-2xl font-bold tracking-tight sm:text-3xl">
            {view === "user"
              ? isNe
                ? "प्रमाणित गाइड छान्नुहोस्, सिधै कुरा गर्नुहोस्"
                : "Pick a verified guide, chat, and agree your price"
              : isNe
                ? "आफ्नै टुर राख्नुहोस्, आफ्नै समयमा कमाउनुहोस्"
                : "Publish your tours and manage bookings in one app"}
          </h3>
          <p className="mt-3 text-base leading-relaxed text-ink-soft">
            {view === "user"
              ? isNe
                ? "हरेक गाइडको परिचयपत्र र इजाजतपत्र हाम्रो टोलीले जाँचेको हुन्छ। व्यक्तिगत फोन नम्बर नदिई एपभित्रै यात्रा तय गर्नुहोस्।"
                : "See verified ID status, spoken languages, and real traveller reviews on every profile, and keep your route and booking record right inside Connect."
              : isNe
                ? "टोलीबाट कागजात प्रमाणित भएपछि आफ्नै मूल्य तोकेर टुर राख्नुहोस् र नेपालभरका यात्रुसँग सिधै जोडिनुहोस्।"
                : "Once your ID and guide licence are verified by our team, set your own daily rates and reply to direct booking enquiries from travellers."}
          </p>

          <div
            role="tablist"
            aria-label={isNe ? "एप छान्नुहोस्" : "Select app preview"}
            className="mt-6 inline-flex rounded-xl border border-stone-200 bg-stone-50 p-1 dark:border-slate-700 dark:bg-slate-900"
          >
            <button
              id="app-tab-user"
              role="tab"
              type="button"
              aria-selected={view === "user"}
              aria-controls="app-preview-panel"
              onClick={() => setView("user")}
              className={`min-h-[40px] rounded-lg px-4 py-2 text-xs font-semibold transition sm:text-sm ${
                view === "user" ? "bg-mountain text-white dark:bg-white dark:text-mountain" : "text-stone-700 hover:text-mountain dark:text-slate-300"
              }`}
            >
              Connect User
            </button>
            <button
              id="app-tab-guide"
              role="tab"
              type="button"
              aria-selected={view === "guide"}
              aria-controls="app-preview-panel"
              onClick={() => setView("guide")}
              className={`min-h-[40px] rounded-lg px-4 py-2 text-xs font-semibold transition sm:text-sm ${
                view === "guide" ? "bg-[#C94100] text-white" : "text-stone-700 hover:text-mountain dark:text-slate-300"
              }`}
            >
              Connect Guide
            </button>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link href={href(locale, "/download")} className="btn btn-primary text-sm">
              {isNe ? "एप डाउनलोड हेर्नुहोस्" : "Download the App"}
              <Icon name="arrow" className="h-4 w-4" />
            </Link>
            <Link href={href(locale, view === "user" ? "/tourists" : "/guides")} className="btn btn-outline text-sm">
              {isNe ? "थप विवरण" : "Explore features"}
            </Link>
          </div>
        </div>

        {/* Phone mockup showing generated placeholder UI screenshots */}
        <div
          id="app-preview-panel"
          role="tabpanel"
          aria-labelledby={view === "user" ? "app-tab-user" : "app-tab-guide"}
          className="flex justify-center gap-4 lg:col-span-6"
        >
          <div className="w-[240px] overflow-hidden rounded-2xl border-[5px] border-mountain bg-mountain sm:w-[270px]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={view === "user" ? "/screenshots/user-home.png" : "/screenshots/guide-dashboard.png"}
              alt={view === "user" ? "Connect User app preview screen" : "Connect Guide app preview screen"}
              width={270}
              height={540}
              loading="lazy"
              className="h-auto w-full object-cover"
            />
          </div>
          {view === "user" && (
            <div className="hidden w-[220px] translate-y-4 overflow-hidden rounded-2xl border-[5px] border-mountain bg-mountain sm:block">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/screenshots/user-chat.png"
                alt="Connect User in-app chat and price offer preview"
                width={220}
                height={440}
                loading="lazy"
                className="h-auto w-full object-cover"
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
