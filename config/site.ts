/**
 * CENTRAL CONFIGURATION FOR CONNECT
 * ───────────────────────────────────────────────────────────────────────────
 * Single source of truth for everything you will update after the demo phase:
 *  - Site URL, brand & legal registration details (PAN, OCR, Tourism Licence)
 *  - Stats (controlled by `showStats` so nothing misleading is ever displayed)
 *  - User & Guide app APK / TestFlight / Play Store / App Store links
 *  - Official Documents & Licences gallery (/safety & /about)
 *  - Payment methods, explainer video sources, currency rates, and analytics
 *
 * Leaving any legal/download field empty ("") is safe: the UI automatically
 * displays an honest "Coming soon / Verification in progress" badge or a
 * "Notify me" capture instead of fake information or broken links.
 */

export interface AppReleaseConfig {
  nameEn: string;
  nameNe: string;
  taglineEn: string;
  taglineNe: string;
  /** Direct APK path (e.g. "/downloads/connect-user.apk") or external HTTPS URL. Leave "" while demo/beta is pending. */
  apkUrl: string;
  version: string;
  buildNumber: string;
  size: string;
  updatedAt: string;
  minAndroid: string;
  minIos: string;
  /** SHA-256 hex digest so testers can verify APK integrity. */
  sha256: string;
  /** Optional Apple TestFlight public link. */
  testflightUrl: string;
  /** Official store URLs for Phase 2 launch. */
  playStoreUrl: string;
  appStoreUrl: string;
}

export interface LegalDocumentItem {
  id: string;
  nameEn: string;
  nameNe: string;
  issuerEn: string;
  issuerNe: string;
  /** Path in /public/documents/... (PDF or image). Leave "" while pending. */
  fileUrl: string;
  status: "verified" | "pending";
}

export interface PaymentMethodConfig {
  id: string;
  name: string;
  logoUrl: string;
  enabled: boolean;
}

export type CurrencyCode = "NPR" | "USD" | "EUR";

const rawSiteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://www.connectnepal.me").replace(/\/+$/, "");

export const siteConfig = {
  /** Public canonical URL (used for metadataBase, canonical, OG tags, sitemap, QR codes). */
  siteUrl: rawSiteUrl,
  brandName: "Connect",
  brandNameNe: "कनेक्ट (Connect)",
  legalName: "Connect Nepal",
  /** Set to false once real APK, legal registration numbers, and verified listings are live. */
  isDemo: true,

  /**
   * Legal & business identity.
   * Keep empty strings ("") until official documents are issued — the UI will show
   * a neat "Verification in progress / Coming soon" badge and never invent fake numbers.
   */
  legal: {
    panNumber: process.env.NEXT_PUBLIC_PAN_NUMBER || "",
    companyRegistration: process.env.NEXT_PUBLIC_COMPANY_REG || "",
    tourismLicence: process.env.NEXT_PUBLIC_TOURISM_LICENCE || "",
    addressEn: process.env.NEXT_PUBLIC_ADDRESS || "Kathmandu, Nepal",
    addressNe: "काठमाडौँ, नेपाल",
    email: process.env.NEXT_PUBLIC_CONTACT_EMAIL || "",
    supportEmail: process.env.NEXT_PUBLIC_SUPPORT_EMAIL || "",
    phone: process.env.NEXT_PUBLIC_PHONE || "",
    /** Full WhatsApp URL, e.g. "https://wa.me/97798XXXXXXXX". Empty hides direct number & opens enquiry fallback. */
    whatsappUrl: process.env.NEXT_PUBLIC_WHATSAPP_URL || "",
    responseTimeEn: "24 hours",
    responseTimeNe: "२४ घण्टा",
    mapsEmbedUrl: "https://www.google.com/maps?q=Kathmandu%2C%20Nepal&output=embed",
  },

  socials: {
    facebook: process.env.NEXT_PUBLIC_FACEBOOK_URL || "",
    instagram: process.env.NEXT_PUBLIC_INSTAGRAM_URL || "",
    tiktok: process.env.NEXT_PUBLIC_TIKTOK_URL || "",
    youtube: process.env.NEXT_PUBLIC_YOUTUBE_URL || "",
  },

  /**
   * One single source of truth for homepage/directory numbers.
   * Set `showStats: true` when you have real launch numbers to publish.
   */
  stats: {
    showStats: false,
    verifiedGuides: 8, // matches data/guides.ts preview directory count
    destinationsCovered: 6, // matches data/destinations.ts count
    tripsBooked: 0,
    demoBadgeEn: "Preview · Launching across Nepal",
    demoBadgeNe: "पूर्वावलोकन · नेपालभर सुरु हुँदै",
  },

  /**
   * App distribution config.
   * When `apkUrl` is empty, every Android download button automatically becomes
   * "APK coming soon" with a "Notify me" email capture. Paste the URL when ready!
   */
  apps: {
    user: {
      nameEn: "Connect User",
      nameNe: "Connect User (यात्रु एप)",
      taglineEn: "Find verified local guides, join tours, chat, negotiate a fair price, and book securely.",
      taglineNe: "प्रमाणित स्थानीय गाइड खोज्नुहोस्, टुरमा जोडिनुहोस्, च्याट, उचित मूल्य सहमति र सुरक्षित बुकिङ गर्नुहोस्।",
      apkUrl: process.env.NEXT_PUBLIC_USER_APK_URL || "https://github.com/Kushalitgithub/Connect_Download/releases/latest/download/Connect.apk",
      version: "0.9.0-beta",
      buildNumber: "1",
      size: "Android APK",
      updatedAt: "2026-12-23",
      minAndroid: "Android 8.0+",
      minIos: "iOS 15+",
      sha256: process.env.NEXT_PUBLIC_USER_APK_SHA256 || "",
      testflightUrl: process.env.NEXT_PUBLIC_USER_TESTFLIGHT_URL || "",
      playStoreUrl: process.env.NEXT_PUBLIC_USER_PLAY_URL || "",
      appStoreUrl: process.env.NEXT_PUBLIC_USER_APPSTORE_URL || "",
    } satisfies AppReleaseConfig,
    guide: {
      nameEn: "Connect Guide",
      nameNe: "Connect Guide (गाइड एप)",
      taglineEn: "Create tours, set your own rates, chat with travellers, and manage bookings after verification.",
      taglineNe: "प्रमाणीकरण पछि टुर बनाउनुहोस्, आफ्नै मूल्य तोक्नुहोस्, यात्रुसँग च्याट र बुकिङ व्यवस्थापन गर्नुहोस्।",
      apkUrl: process.env.NEXT_PUBLIC_GUIDE_APK_URL || "https://github.com/Kushalitgithub/Connect_Download/releases/latest/download/Connect_Guide.apk",
      version: "0.9.0-beta",
      buildNumber: "1",
      size: "Android APK",
      updatedAt: "2026-12-23",
      minAndroid: "Android 8.0+",
      minIos: "iOS 15+",
      sha256: process.env.NEXT_PUBLIC_GUIDE_APK_SHA256 || "",
      testflightUrl: process.env.NEXT_PUBLIC_GUIDE_TESTFLIGHT_URL || "",
      playStoreUrl: process.env.NEXT_PUBLIC_GUIDE_PLAY_URL || "",
      appStoreUrl: process.env.NEXT_PUBLIC_GUIDE_APPSTORE_URL || "",
    } satisfies AppReleaseConfig,
  },

  /**
   * Official company documents & tourism licences gallery shown on /safety and /about.
   * Drop PDFs/images into /public/documents/ and fill `fileUrl` + `status: "verified"` when ready.
   */
  documents: [
    {
      id: "ocr-registration",
      nameEn: "Company Registration Certificate",
      nameNe: "कम्पनी दर्ता प्रमाणपत्र",
      issuerEn: "Office of the Company Registrar, Nepal",
      issuerNe: "कम्पनी रजिष्ट्रारको कार्यालय, नेपाल",
      fileUrl: "",
      status: "pending",
    },
    {
      id: "pan-certificate",
      nameEn: "PAN / Tax Registration",
      nameNe: "स्थायी लेखा नम्बर (PAN) दर्ता",
      issuerEn: "Inland Revenue Department, Nepal",
      issuerNe: "आन्तरिक राजस्व विभाग, नेपाल",
      fileUrl: "",
      status: "pending",
    },
    {
      id: "tourism-licence",
      nameEn: "Tourism Marketplace / Agency Licence",
      nameNe: "पर्यटन व्यवसाय इजाजतपत्र",
      issuerEn: "Department of Tourism, Government of Nepal",
      issuerNe: "पर्यटन विभाग, नेपाल सरकार",
      fileUrl: "",
      status: "pending",
    },
  ] as LegalDocumentItem[],

  /**
   * In-app payment methods are pending final confirmation before launch.
   * Keep all entries disabled (`enabled: false`) so no unconfirmed payment method is advertised.
   */
  paymentMethods: [
    { id: "esewa", name: "eSewa", logoUrl: "/assets/payments/esewa.png", enabled: false },
    { id: "khalti", name: "Khalti", logoUrl: "/assets/payments/khalti.png", enabled: false },
    { id: "mobile-banking", name: "Mobile Banking", logoUrl: "/assets/payments/mobile-banking.png", enabled: false },
    { id: "visa", name: "Visa", logoUrl: "/assets/payments/visa.png", enabled: false },
    { id: "mastercard", name: "Mastercard", logoUrl: "/assets/payments/mastercard.png", enabled: false },
  ] satisfies PaymentMethodConfig[],

  /**
   * "Connect Tourist Android Beta" real-APK walkthrough videos (English & Nepali ElevenLabs narration + warm background music).
   * To swap in filmed videos later, replace `en.src` / `ne.src` (or paste `youtubeUrl`).
   */
  video: {
    src: process.env.NEXT_PUBLIC_VIDEO_SRC || "/video/connect-tourist-guide-en.mp4",
    en: {
      src: process.env.NEXT_PUBLIC_VIDEO_EN_SRC || "/video/connect-tourist-guide-en.mp4",
      poster: "/video/poster-tourist-en.jpg",
      durationSeconds: 124,
      durationLabel: "2:04",
    },
    ne: {
      src: process.env.NEXT_PUBLIC_VIDEO_NE_SRC || "/video/connect-tourist-guide-ne.mp4",
      poster: "/video/poster-tourist-ne.jpg",
      durationSeconds: 148,
      durationLabel: "२:२८",
    },
    youtubeUrl: process.env.NEXT_PUBLIC_VIDEO_YOUTUBE_URL || "",
    poster: "/video/poster-tourist-en.jpg",
    captionsEn: "/video/captions-tourist-en.vtt",
    captionsNe: "/video/captions-tourist-ne.vtt",
    durationSeconds: 124,
    comingSoon: false,
    badgeEn: "Connect Tourist Android Beta APK walkthrough — download and test now at /download.",
    badgeNe: "Connect Tourist Android बेटा APK गाइड — अहिले /download बाट डाउनलोड गरी परीक्षण गर्नुहोस्।",
  },

  /** Static approximate exchange rates (base = NPR) for transparent trip/guide estimates. */
  currencies: {
    base: "NPR" as CurrencyCode,
    rates: {
      NPR: { symbol: "NPR ", rate: 1, label: "NPR (रू)" },
      USD: { symbol: "$", rate: 1 / 135, label: "USD ($)" },
      EUR: { symbol: "€", rate: 1 / 146, label: "EUR (€)" },
    },
  },

  /** Optional analytics (disabled automatically when empty). */
  analytics: {
    plausibleDomain: process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN || "",
    gaId: process.env.NEXT_PUBLIC_GA_ID || "",
  },
} as const;

export function formatMoney(nprAmount: number, currency: CurrencyCode): string {
  const cfg = siteConfig.currencies.rates[currency];
  const converted = nprAmount * cfg.rate;
  if (currency === "NPR") {
    return `${cfg.symbol}${Math.round(converted).toLocaleString("en-US")}`;
  }
  return `${cfg.symbol}${Math.round(converted).toLocaleString("en-US")}`;
}

export function formatRange(minNpr: number, maxNpr: number, currency: CurrencyCode): string {
  return `${formatMoney(minNpr, currency)} – ${formatMoney(maxNpr, currency)}`;
}
