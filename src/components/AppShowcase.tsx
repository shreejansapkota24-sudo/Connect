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
    <div className="mt-16 overflow-hidden rounded-4xl border border-stone-200/80 bg-gradient-to-br from-cream via-white to-brand-soft/40 p-6 shadow-card dark:border-slate-800 dark:from-[#101C30] dark:via-[#0E182A] dark:to-[#161D2E] sm:p-10">
      <div className="grid items-center gap-10 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <span className="eyebrow">
            <Icon name="smartphone" className="h-3.5 w-3.5" />
            {isNe ? "एप भित्रको झलक (पूर्वावलोकन)" : "Inside the Connect Apps (Preview)"}
          </span>
          <h3 className="mt-4 text-2xl font-extrabold tracking-tight sm:text-3xl">
            {view === "user"
              ? isNe
                ? "प्रमाणित गाइड खोज्नुहोस्, च्याट र मोलमोलाइ गर्नुहोस्"
                : "Browse verified guides, chat directly, and agree a fair price"
              : isNe
                ? "आफ्नो टुर प्रकाशित गर्नुहोस् र आफ्नै समयतालिकामा कमाउनुहोस्"
                : "Publish tours, negotiate directly, and manage bookings in one place"}
          </h3>
          <p className="mt-3 text-base leading-relaxed text-ink-soft">
            {view === "user"
              ? isNe
                ? "हरेक गाइडको परिचय र इजाजतपत्र जाँचिएको हुन्छ। व्यक्तिगत फोन नम्बर नदिई एपमै यात्रा योजना बनाउनुहोस्।"
                : "Every guide profile shows verified ID status, spoken languages, and traveller reviews. Keep your itinerary and payment record inside Connect."
              : isNe
                ? "गाइड खाता एडमिनबाट स्वीकृत भएपछि तपाईंले आफ्नै मूल्यमा टुर बनाउन र नेपालभरका यात्रुसँग जोडिन सक्नुहुन्छ।"
                : "Once your guide documents are approved by our team, list tours at your own rates and receive direct booking enquiries from travellers."}
          </p>

          <div className="mt-6 inline-flex rounded-full border border-stone-200 bg-white p-1 shadow-sm dark:border-slate-700 dark:bg-slate-900">
            <button
              type="button"
              onClick={() => setView("user")}
              className={`min-h-[40px] rounded-full px-5 py-2 text-xs font-bold transition sm:text-sm ${
                view === "user" ? "bg-mountain text-white shadow-sm dark:bg-white dark:text-mountain" : "text-stone-600 hover:text-mountain dark:text-slate-300"
              }`}
            >
              Connect User
            </button>
            <button
              type="button"
              onClick={() => setView("guide")}
              className={`min-h-[40px] rounded-full px-5 py-2 text-xs font-bold transition sm:text-sm ${
                view === "guide" ? "bg-brand text-white shadow-sm" : "text-stone-600 hover:text-mountain dark:text-slate-300"
              }`}
            >
              Connect Guide
            </button>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link href={href(locale, "/download")} className="btn btn-primary !px-5 !py-2.5 text-sm">
              {isNe ? "एप डाउनलोड हेर्नुहोस्" : "Download the App"}
              <Icon name="arrow" className="h-4 w-4" />
            </Link>
            <Link href={href(locale, view === "user" ? "/tourists" : "/guides")} className="btn btn-outline !px-5 !py-2.5 text-sm">
              {isNe ? "थप विवरण" : "Explore features"}
            </Link>
          </div>
        </div>

        {/* Phone mockup showing generated placeholder UI screenshots */}
        <div className="flex justify-center gap-4 lg:col-span-6">
          <div className="w-[240px] overflow-hidden rounded-[2.2rem] border-[6px] border-mountain bg-mountain shadow-lift sm:w-[270px]">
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
            <div className="hidden w-[220px] translate-y-6 overflow-hidden rounded-[2rem] border-[6px] border-mountain bg-mountain shadow-lift sm:block">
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
