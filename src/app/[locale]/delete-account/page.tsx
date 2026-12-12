import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale, pick } from "@/lib/i18n";
import { siteCtx } from "@/lib/site";
import { pageMeta } from "@/lib/seo";
import { LegalView, loadLegal } from "@/components/LegalView";
import { DeleteAccountForm } from "@/components/forms";

type P = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const ctx = await siteCtx(locale);
  const p = await loadLegal("delete-account");
  return pageMeta(ctx, { path: "/delete-account", title: p ? pick(locale, p.titleEn, p.titleNe) : "Delete account" });
}

export default async function DeleteAccountPage({ params }: P) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const { t, settings } = await siteCtx(locale);
  return (
    <LegalView
      slug="delete-account"
      locale={locale}
      t={t}
      after={
        <div id="request" className="mt-10 rounded-3xl border border-slate-200 bg-white p-6 shadow-card sm:p-8">
          <h2 className="text-2xl">{t("delete.form.title")}</h2>
          <p className="mb-6 mt-2 text-ink-soft">{t("delete.form.sub")}</p>
          <DeleteAccountForm t={t} />
          <p className="mt-5 text-sm text-ink-mute">
            {settings.supportEmail} · {t("contact.response")} {settings.responseTime}
          </p>
        </div>
      }
    />
  );
}
