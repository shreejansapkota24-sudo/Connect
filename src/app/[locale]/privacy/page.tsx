import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PRIVACY_POLICY } from "@/data/legal-docs";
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
    path: "/privacy",
    title: locale === "ne" ? PRIVACY_POLICY.titleNe : PRIVACY_POLICY.titleEn,
    description: locale === "ne" ? PRIVACY_POLICY.summaryNe : PRIVACY_POLICY.summaryEn,
  });
}

export default async function PrivacyPage({ params }: P) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const { settings } = await siteCtx(locale);
  return (
    <LegalDocumentLayout
      doc={PRIVACY_POLICY}
      locale={locale}
      companyName={settings.companyName}
      address={settings.address}
      contactEmail={settings.supportEmail || settings.contactEmail}
    />
  );
}
