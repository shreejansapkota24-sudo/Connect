"use client";

import { useEffect } from "react";

/** Registers the lightweight offline-fallback PWA service worker. */
export function PwaRegister() {
  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
  }, []);
  return null;
}
