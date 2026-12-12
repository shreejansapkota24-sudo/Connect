import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import "@fontsource-variable/inter";
import "@fontsource-variable/noto-sans-devanagari";
import "../globals.css";
import { isLocale, href, type Locale } from "@/lib/i18n";
import { siteCtx } from "@/lib/site";
import { brandCss } from "@/lib/brand";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { CookieConsent } from "@/components/CookieConsent";
import { WelcomeIntro } from "@/components/WelcomeIntro";
import { LiveChat } from "@/components/LiveChat";
import { JsonLd } from "@/components/JsonLd";

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#F25400" };

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const ctx = await siteCtx(locale);
  return {
    metadataBase: new URL(ctx.base),
    title: { default: ctx.t("misc.seo.home.title"), template: `%s | ${ctx.settings.siteName}` },
    description: ctx.settings.seoDescription,
    applicationName: ctx.settings.siteName,
    robots: { index: true, follow: true },
    formatDetection: { telephone: false },
  };
}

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
    { href: h("/how-it-works"), label: t("common.nav.how") },
    { href: h("/download"), label: t("common.nav.download") },
    { href: h("/help"), label: t("common.nav.help") },
  ];

  const sameAs = (["facebook", "instagram", "tiktok", "youtube"] as const).map((k) => settings[k]).filter(Boolean);

  return (
    <html lang={locale}>
      <head>
        <style dangerouslySetInnerHTML={{ __html: brandCss(settings.brandColor) }} />
        <noscript dangerouslySetInnerHTML={{ __html: "<style>.reveal{opacity:1!important;transform:none!important}</style>" }} />
      </head>
      <body>
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-white focus:px-4 focus:py-2 focus:shadow-lift">
          {t("common.skip")}
        </a>
        <Header locale={locale} logoUrl={settings.logoUrl} siteName={settings.siteName} nav={nav} ctaLabel={t("common.nav.cta")} ctaHref={h("/download")} menuLabel={t("common.nav.menu")} />
        <WelcomeIntro locale={locale} siteName={settings.siteName} />
        <main id="main">{children}</main>
        <Footer ctx={ctx} />
        <LiveChat locale={locale} siteName={settings.siteName} supportEmail={settings.supportEmail} phone={settings.phone} responseTime={settings.responseTime} whatsapp={settings.whatsapp} />
        <CookieConsent gaId={settings.gaId} pixelId={settings.metaPixelId} text={t("common.cookie.text")} accept={t("common.cookie.accept")} decline={t("common.cookie.decline")} />
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "Organization",
            name: settings.siteName,
            legalName: settings.companyName,
            url: base,
            logo: settings.logoUrl.startsWith("http") ? settings.logoUrl : `${base}${settings.logoUrl}`,
            email: settings.contactEmail,
            telephone: settings.phone,
            sameAs,
          }}
        />
      </body>
    </html>
  );
}
