"use client";

import { useEffect, useState } from "react";
import { ChevronUp } from "lucide-react";

/**
 * Clean brand-coloured back-to-top button:
 *  - Fades in smoothly after scrolling past 360px
 *  - Automatically hides whenever Help & Support or Talk with agent panel is open
 *  - Scrolls smoothly to top (respects prefers-reduced-motion)
 */
export function ScrollToTop() {
  const [visible, setVisible] = useState(false);
  const [panelOpen, setPanelOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 360);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onPanelState = (e: Event) => {
      const detail = (e as CustomEvent<{ panel: "none" | "support" | "agent" }>).detail;
      setPanelOpen(Boolean(detail && detail.panel !== "none"));
    };
    window.addEventListener("connect:panel-state", onPanelState);
    return () => window.removeEventListener("connect:panel-state", onPanelState);
  }, []);

  function goTop() {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
  }

  const show = visible && !panelOpen;

  return (
    <button
      type="button"
      onClick={goTop}
      aria-label="Scroll to top"
      className={`fixed bottom-[84px] right-5 z-40 inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-mountain text-white shadow-card transition-all duration-300 ease-out hover:bg-[#C94100] dark:bg-slate-800 dark:hover:bg-[#C94100] ${
        show ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-3 opacity-0"
      }`}
    >
      <ChevronUp className="h-5 w-5" strokeWidth={2.25} aria-hidden="true" />
    </button>
  );
}
