"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** Detects Android / iOS and highlights the matching download button (desktop: both shown, no highlight). */
export function DeviceHighlight({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const ua = navigator.userAgent.toLowerCase();
    const isIpadOs = navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1;
    const device = /android/.test(ua) ? "android" : /iphone|ipad|ipod/.test(ua) || isIpadOs ? "ios" : "desktop";
    ref.current?.setAttribute("data-device", device);
  }, []);
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
