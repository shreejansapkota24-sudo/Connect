import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TERMS_AND_CONDITIONS } from "@/data/legal-docs";
import { isLocale } from "@/lib/i18n";
import { siteCtx } from "@/lib/site";
import { pageMeta } from "@/lib/seo";
import { LegalDocumentLayout } from "@/components/LegalDocumentLayout";

type P = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const ctx = await siteCtx(locale);
  return pageMeta(ctx, {
    path: "/terms",
    title: locale === "ne" ? TERMS_AND_CONDITIONS.titleNe : TERMS_AND_CONDITIONS.titleEn,
    description: locale === "ne" ? TERMS_AND_CONDITIONS.summaryNe : TERMS_AND_CONDITIONS.summaryEn,
  });
}

export default async function TermsPage({ params }: P) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const { settings } = await siteCtx(locale);
  return (
    <LegalDocumentLayout
      doc={TERMS_AND_CONDITIONS}
      locale={locale}
      companyName={settings.companyName}
      address={settings.address}
      contactEmail={settings.supportEmail || settings.contactEmail}
    />
  );
}
