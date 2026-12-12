"use client";

import Link from "next/link";
import { useState } from "react";
import { href, type Locale } from "@/lib/i18n";
import { Icon } from "./Icon";

/**
 * Interactive dual-app preview showing Connect User (tourist experience) and Connect Guide
 * (guide earnings & booking management) so visitors can see how the marketplace works before installing.
 */
export function AppShowcase({ locale }: { locale: Locale }) {
  const [view, setView] = useState<"user" | "guide">("user");
  const isNe = locale === "ne";

  return (
    <div className="mt-16 overflow-hidden rounded-4xl border border-stone-200/80 bg-gradient-to-br from-stone-50 via-white to-brand-soft/40 p-6 shadow-card sm:p-10">
      <div className="grid items-center gap-10 lg:grid-cols-12">
        {/* Left copy + switcher */}
        <div className="lg:col-span-6">
          <span className="eyebrow">
            <Icon name="smartphone" className="h-3.5 w-3.5" />
            {isNe ? "एप भित्रको झलक" : "Inside the Connect Apps"}
          </span>
          <h3 className="mt-4 text-2xl font-extrabold tracking-tight text-stone-900 sm:text-3xl">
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
                : "Every guide profile shows verified ID status, spoken languages, and real traveller reviews. Keep your itinerary and payment record inside the app."
              : isNe
                ? "गाइड खाता एडमिनबाट स्वीकृत भएपछि तपाईंले आफ्नै मूल्यमा टुर बनाउन र नेपालभरका यात्रुसँग जोडिन सक्नुहुन्छ।"
                : "Once your guide documents are approved by our team, list tours at your own rates and receive direct booking enquiries from travellers visiting Nepal."}
          </p>

          <div className="mt-6 inline-flex rounded-full border border-stone-200 bg-white p-1 shadow-sm">
            <button
              type="button"
              onClick={() => setView("user")}
              className={`rounded-full px-5 py-2 text-xs font-bold transition sm:text-sm ${
                view === "user" ? "bg-stone-900 text-white shadow-sm" : "text-stone-600 hover:text-stone-900"
              }`}
            >
              Connect User
            </button>
            <button
              type="button"
              onClick={() => setView("guide")}
              className={`rounded-full px-5 py-2 text-xs font-bold transition sm:text-sm ${
                view === "guide" ? "bg-brand text-white shadow-sm" : "text-stone-600 hover:text-stone-900"
              }`}
            >
              Connect Guide
            </button>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link href={href(locale, "/download")} className="btn btn-primary !px-5 !py-2.5 text-sm">
              {isNe ? "एप डाउनलोड गर्नुहोस्" : "Download the App"}
              <Icon name="arrow" className="h-4 w-4" />
            </Link>
            <Link href={href(locale, view === "user" ? "/tourists" : "/guides")} className="btn btn-outline !px-5 !py-2.5 text-sm">
              {isNe ? "थप विवरण" : "Explore features"}
            </Link>
          </div>
        </div>

        {/* Right clean phone UI preview */}
        <div className="flex justify-center lg:col-span-6">
          <div className="w-full max-w-[330px] rounded-[2.5rem] border-[6px] border-stone-900 bg-stone-50 p-4 shadow-lift">
            {/* Phone top bar */}
            <div className="mb-4 flex items-center justify-between px-1">
              <span className="inline-flex items-center gap-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/connect-logo.png" alt="" className="h-6 w-6 rounded-md" width={24} height={24} />
                <span className="text-xs font-extrabold text-stone-900">{view === "user" ? "Connect User" : "Connect Guide"}</span>
              </span>
              <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                {view === "user" ? (isNe ? "काठमाडौँ" : "Kathmandu") : isNe ? "प्रमाणित गाइड" : "Verified"}
              </span>
            </div>

            {view === "user" ? (
              <div className="space-y-3">
                {/* Sample Verified Guide Card */}
                <div className="rounded-2xl border border-stone-200 bg-white p-3.5 shadow-sm">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-brand-soft text-sm font-extrabold text-brand-deeper">PS</span>
                      <div>
                        <p className="flex items-center gap-1 text-sm font-bold text-stone-900">
                          Pemba Sherpa
                          <Icon name="verified" className="h-4 w-4 text-brand" />
                        </p>
                        <p className="text-[11px] text-stone-500">Khumbu &amp; Kathmandu · EN, नेपाली</p>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-0.5 text-xs font-bold text-stone-900">
                      <Icon name="star" className="h-3.5 w-3.5 fill-brand text-brand" />
                      4.9
                    </span>
                  </div>
                  <div className="mt-3 flex items-center justify-between border-t border-stone-100 pt-2.5 text-xs">
                    <span className="font-semibold text-stone-600">{isNe ? "वार्तालाप योग्य मूल्य" : "Negotiable daily rate"}</span>
                    <span className="rounded-full bg-brand px-3 py-1 font-bold text-white">{isNe ? "च्याट र बुक" : "Chat & Book"}</span>
                  </div>
                </div>

                {/* In-app chat negotiation bubble */}
                <div className="rounded-2xl border border-stone-200 bg-white p-3.5 shadow-sm">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-stone-400">{isNe ? "एप भित्रै च्याट" : "In-app negotiation"}</p>
                  <div className="mt-2 space-y-2 text-xs">
                    <div className="w-fit rounded-xl rounded-bl-sm bg-stone-100 px-3 py-1.5 text-stone-700">
                      {isNe ? "भोलि बिहान पाटन हेरिटेज वाकको लागि उपलब्ध हुनुहुन्छ?" : "Available for a Patan heritage walk tomorrow?"}
                    </div>
                    <div className="ml-auto w-fit rounded-xl rounded-br-sm bg-stone-900 px-3 py-1.5 text-white">
                      {isNe ? "हजुर, बिहान ९ बजे भेट्न सक्छौं।" : "Yes! Let's meet at 9 AM — sending confirmed quote."}
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                {/* Guide verification status + earnings preview */}
                <div className="rounded-2xl bg-stone-900 p-4 text-white">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-medium text-stone-400">{isNe ? "खाता अवस्था" : "Account status"}</span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[10px] font-bold text-emerald-300">
                      <Icon name="checkCircle" className="h-3 w-3" />
                      {isNe ? "स्वीकृत" : "Approved"}
                    </span>
                  </div>
                  <p className="mt-2 text-lg font-extrabold">{isNe ? "आफ्नै मूल्य तोक्नुहोस्" : "Your tours, your rates"}</p>
                  <p className="mt-1 text-xs text-stone-300">{isNe ? "सक्रिय टुर: ३ · आगामी बुकिङ: २" : "Active tours: 3 · Upcoming bookings: 2"}</p>
                </div>

                <div className="rounded-2xl border border-stone-200 bg-white p-3.5 shadow-sm">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-stone-900">{isNe ? "नयाँ यात्रा अनुरोध" : "New booking request"}</span>
                    <span className="rounded-full bg-brand-soft px-2 py-0.5 text-[10px] font-bold text-brand-deeper">Pokhara</span>
                  </div>
                  <p className="mt-1 text-xs text-stone-500">{isNe ? "२ यात्रु · ३ दिनको पुन हिल ट्रेक" : "2 travellers · 3-day Poon Hill trek"}</p>
                  <div className="mt-3 grid grid-cols-2 gap-2 text-xs font-bold">
                    <span className="rounded-xl bg-brand py-1.5 text-center text-white">{isNe ? "स्वीकार / प्रस्ताव" : "Send Quote"}</span>
                    <span className="rounded-xl border border-stone-200 py-1.5 text-center text-stone-700">{isNe ? "च्याट" : "Message"}</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
