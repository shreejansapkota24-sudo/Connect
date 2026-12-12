"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { siteConfig } from "@/config/site";
import { href, type Locale } from "@/lib/i18n";
import { Icon } from "./Icon";

/**
 * Sticky mobile-only bottom action bar ("Download App" + "WhatsApp" / Contact).
 * Automatically hidden on /download and whenever an on-screen keyboard is open.
 */
export function MobileStickyBar({ locale, whatsappUrl }: { locale: Locale; whatsappUrl: string }) {
  const pathname = usePathname() || "/";
  const [keyboardOpen, setKeyboardOpen] = useState(false);

  const normalized = pathname.replace(/^\/(en|ne)(?=\/|$)/, "") || "/";
  const hideOnRoute = normalized === "/download" || normalized.startsWith("/download/");

  useEffect(() => {
    const onFocusIn = (e: FocusEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") setKeyboardOpen(true);
    };
    const onFocusOut = () => setKeyboardOpen(false);

    const vv = window.visualViewport;
    const onResize = () => {
      if (!vv) return;
      // On mobile browsers, visualViewport shrinks sharply when virtual keyboard opens
      setKeyboardOpen(window.innerHeight - vv.height > 140);
    };

    document.addEventListener("focusin", onFocusIn);
    document.addEventListener("focusout", onFocusOut);
    vv?.addEventListener("resize", onResize);
    return () => {
      document.removeEventListener("focusin", onFocusIn);
      document.removeEventListener("focusout", onFocusOut);
      vv?.removeEventListener("resize", onResize);
    };
  }, []);

  if (hideOnRoute || keyboardOpen) return null;

  const isNe = locale === "ne";
  const wa = whatsappUrl || siteConfig.legal.whatsappUrl;

  return (
    <div
      role="region"
      aria-label={isNe ? "त्वरित कार्यहरू" : "Quick mobile actions"}
      className="pb-safe fixed inset-x-0 bottom-0 z-40 border-t border-stone-200/90 bg-white/95 px-3 pt-2.5 shadow-[0_-8px_24px_-12px_rgba(15,34,61,0.18)] backdrop-blur-lg dark:border-slate-800 dark:bg-[#0B1322]/95 lg:hidden"
    >
      <div className="mx-auto grid max-w-lg grid-cols-2 gap-2.5">
        <Link href={href(locale, "/download")} className="btn btn-primary !min-h-[44px] !px-4 !py-2.5 text-sm">
          <Icon name="download" className="h-4 w-4" />
          {isNe ? "एप डाउनलोड" : "Download App"}
        </Link>
        {wa ? (
          <a
            href={wa}
            target="_blank"
            rel="noopener noreferrer"
            className="btn !min-h-[44px] bg-[#168A45] !px-4 !py-2.5 text-sm text-white hover:bg-[#127339]"
          >
            <Icon name="chat" className="h-4 w-4" />
            WhatsApp
          </a>
        ) : (
          <Link href={href(locale, "/contact")} className="btn btn-dark !min-h-[44px] !px-4 !py-2.5 text-sm">
            <Icon name="chat" className="h-4 w-4" />
            {isNe ? "सम्पर्क / WhatsApp" : "WhatsApp / Enquiry"}
          </Link>
        )}
      </div>
    </div>
  );
}
