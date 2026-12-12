import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale, pick } from "@/lib/i18n";
import { siteCtx } from "@/lib/site";
import { pageMeta } from "@/lib/seo";
import { LegalView, loadLegal } from "@/components/LegalView";

type P = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const ctx = await siteCtx(locale);
  const p = await loadLegal("terms");
  return pageMeta(ctx, { path: "/terms", title: p ? pick(locale, p.titleEn, p.titleNe) : "Terms" });
}

export default async function TermsPage({ params }: P) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const { t } = await siteCtx(locale);
  return <LegalView slug="terms" locale={locale} t={t} />;
}
