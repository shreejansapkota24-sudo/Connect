"use client";

import dynamic from "next/dynamic";
import type { Locale } from "@/lib/i18n";

const LazySupportHub = dynamic(() => import("./SupportHub").then((m) => m.SupportHub), {
  ssr: false,
});

export function SupportHubLoader(props: {
  locale: Locale;
  siteName: string;
  supportEmail: string;
  phone: string;
  responseTime: string;
}) {
  return <LazySupportHub {...props} />;
}
