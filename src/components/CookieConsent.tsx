"use client";

import Script from "next/script";
import { useEffect, useState } from "react";

type Props = { gaId: string; pixelId: string; text: string; accept: string; decline: string };
const KEY = "connect_consent";

/** Cookie banner. Analytics (GA / Meta Pixel) only load after the visitor accepts. Nothing is shown if no analytics ID is configured. */
export function CookieConsent({ gaId, pixelId, text, accept, decline }: Props) {
  const [choice, setChoice] = useState<"granted" | "denied" | "unset" | "loading">("loading");
  const needed = !!(gaId || pixelId);

  useEffect(() => {
    const v = localStorage.getItem(KEY);
    setChoice(v === "granted" || v === "denied" ? v : "unset");
  }, []);

  function save(v: "granted" | "denied") {
    localStorage.setItem(KEY, v);
    setChoice(v);
  }

  if (!needed) return null;
  return (
    <>
      {choice === "granted" && gaId && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`} strategy="afterInteractive" />
          <Script id="ga-init" strategy="afterInteractive">{`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${gaId.replace(/[^\w-]/g, "")}',{anonymize_ip:true});`}</Script>
        </>
      )}
      {choice === "granted" && pixelId && (
        <Script id="meta-pixel" strategy="afterInteractive">{`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${pixelId.replace(/\D/g, "")}');fbq('track','PageView');`}</Script>
      )}
      {choice === "unset" && (
        <div role="dialog" aria-label="Cookies" className="fixed bottom-5 left-4 right-4 z-[60] flex max-w-xl flex-col gap-3 rounded-3xl border border-stone-200 bg-white/95 p-5 shadow-lift backdrop-blur sm:flex-row sm:items-center">
          <p className="flex-1 text-sm text-slate-700">{text}</p>
          <div className="flex gap-2">
            <button onClick={() => save("denied")} className="btn btn-outline !px-5 !py-2.5 text-sm">
              {decline}
            </button>
            <button onClick={() => save("granted")} className="btn btn-primary !px-5 !py-2.5 text-sm">
              {accept}
            </button>
          </div>
        </div>
      )}
    </>
  );
}
