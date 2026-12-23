import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { notFound } from "next/navigation";
import { Plus_Jakarta_Sans, Noto_Sans_Devanagari } from "next/font/google";
import "../globals.css";
import { isLocale, href, type Locale } from "@/lib/i18n";
import { siteCtx } from "@/lib/site";
import { brandCss } from "@/lib/brand";
import { siteConfig } from "@/config/site";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { CookieConsent } from "@/components/CookieConsent";
import { WelcomeIntro } from "@/components/WelcomeIntro";
import { BetaApkPopup } from "@/components/BetaApkPopup";
import { SupportHubLoader } from "@/components/SupportHubLoader";
import { ScrollToTop } from "@/components/ScrollToTop";
import { LanguagePrompt } from "@/components/LanguagePrompt";
import { PreferencesProvider } from "@/components/PreferencesProvider";
import { PwaRegister } from "@/components/PwaRegister";
import { JsonLd } from "@/components/JsonLd";

// Load Plus Jakarta Sans as a variable font (do NOT pass explicit `weight` array in Next.js 15.5)
const plusJakarta = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
// Always load Devanagari so the "नेपाली" switcher renders cleanly even on English pages
const notoDeva = Noto_Sans_Devanagari({ subsets: ["devanagari"], weight: ["400", "600", "700"], variable: "--font-deva", display: "swap" });

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F25400" },
    { media: "(prefers-color-scheme: dark)", color: "#0B1322" },
  ],
};

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const ctx = await siteCtx(locale);
  return {
    metadataBase: new URL(ctx.base),
    title: { default: ctx.t("misc.seo.home.title"), template: `%s | ${ctx.settings.siteName}` },
    description: ctx.settings.seoDescription,
    applicationName: ctx.settings.siteName,
    manifest: "/manifest.webmanifest",
    robots: { index: true, follow: true },
    formatDetection: { telephone: false },
  };
}

/** Tiny inline script executed before first paint: applies saved theme without blocking first paint. */
const INIT_SCRIPT = `(function(){try{var t=localStorage.getItem('connect_theme_v1');if(t==='dark'||(!t&&matchMedia('(prefers-color-scheme:dark)').matches)){document.documentElement.classList.add('dark')}}catch(e){}})();`;

export default async function LocaleLayout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale: Locale = raw;
  const ctx = await siteCtx(locale);
  const { t, settings, base } = ctx;
  const h = (p: string) => href(locale, p);

  const nav = [
    { href: h("/tourists"), label: t("common.nav.tourists") },
    { href: h("/guides"), label: t("common.nav.guides") },
    { href: h("/destinations"), label: t("common.link.destinations") },
    { href: h("/how-it-works"), label: t("common.nav.how") },
    { href: h("/safety"), label: t("common.link.safety") },
  ];

  const sameAs = (["facebook", "instagram", "tiktok", "youtube"] as const).map((k) => settings[k]).filter(Boolean);
  const fontVars = `${plusJakarta.variable} ${notoDeva.variable}`;

  return (
    <html lang={locale} className={fontVars} suppressHydrationWarning>
      <head>
        <link rel="preload" href="/connect-logo.png" as="image" />
        <style dangerouslySetInnerHTML={{ __html: brandCss(settings.brandColor) }} />
        <script dangerouslySetInnerHTML={{ __html: INIT_SCRIPT }} />
      </head>
      <body>
        <PreferencesProvider>
          <PwaRegister />
          <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[110] focus:rounded-full focus:bg-white focus:px-4 focus:py-2 focus:text-mountain focus:shadow-lift">
            {t("common.skip")}
          </a>
          <LanguagePrompt locale={locale} />
          <Header locale={locale} logoUrl={settings.logoUrl} siteName={settings.siteName} nav={nav} ctaLabel={t("common.nav.cta")} ctaHref={h("/download")} menuLabel={t("common.nav.menu")} />
          <WelcomeIntro locale={locale} siteName={settings.siteName} />
          <BetaApkPopup locale={locale} />
          <main id="main">{children}</main>
          <Footer ctx={ctx} />
          <SupportHubLoader
            locale={locale}
            siteName={settings.siteName}
            supportEmail={settings.supportEmail || settings.contactEmail || siteConfig.legal.supportEmail}
            phone={settings.phone}
            responseTime={settings.responseTime}
          />
          <ScrollToTop />
          <CookieConsent gaId={settings.gaId} pixelId={settings.metaPixelId} text={t("common.cookie.text")} accept={t("common.cookie.accept")} decline={t("common.cookie.decline")} />
          {siteConfig.analytics.plausibleDomain && (
            <Script defer data-domain={siteConfig.analytics.plausibleDomain} src="https://plausible.io/js/script.js" strategy="afterInteractive" />
          )}
          <JsonLd
            data={{
              "@context": "https://schema.org",
              "@type": "Organization",
              name: settings.siteName,
              legalName: settings.companyName,
              url: base,
              logo: `${base}/connect-logo.png`,
              ...(settings.contactEmail ? { email: settings.contactEmail } : {}),
              ...(settings.phone ? { telephone: settings.phone } : {}),
              address: { "@type": "PostalAddress", addressLocality: "Kathmandu", addressCountry: "NP" },
              sameAs,
            }}
          />
          <JsonLd
            data={{
              "@context": "https://schema.org",
              "@type": ["LocalBusiness", "TravelAgency"],
              name: settings.siteName,
              url: base,
              image: `${base}/connect-logo.png`,
              areaServed: { "@type": "Country", name: "Nepal" },
              ...(settings.contactEmail ? { email: settings.contactEmail } : {}),
              ...(settings.phone ? { telephone: settings.phone } : {}),
              address: {
                "@type": "PostalAddress",
                addressLocality: "Kathmandu",
                addressRegion: "Bagmati",
                addressCountry: "NP",
              },
              geo: {
                "@type": "GeoCoordinates",
                latitude: 27.7172,
                longitude: 85.324,
              },
            }}
          />
        </PreferencesProvider>
      </body>
    </html>
  );
}
