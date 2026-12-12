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
  const p = await loadLegal("privacy");
  return pageMeta(ctx, { path: "/privacy", title: p ? pick(locale, p.titleEn, p.titleNe) : "Privacy Policy" });
}

export default async function PrivacyPage({ params }: P) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const { t, settings } = await siteCtx(locale);
  return (
    <LegalView
      slug="privacy"
      locale={locale}
      t={t}
      after={
        <p className="mt-10 rounded-2xl bg-slate-50 p-5 text-sm text-ink-soft">
          {settings.companyName} · {settings.contactEmail} · {settings.address}
        </p>
      }
    />
  );
}
