import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { digits, formatBytes, formatDate, href, isLocale, pick } from "@/lib/i18n";
import { siteConfig } from "@/config/site";
import { siteCtx } from "@/lib/site";
import { pageMeta } from "@/lib/seo";
import { PageHero } from "@/components/PageHero";
import { DownloadButtons } from "@/components/DownloadButtons";
import { QrCode } from "@/components/QrCode";
import { AppIcon } from "@/components/AppIcon";
import { AndroidGlyph, Icon } from "@/components/Icon";
import { JsonLd } from "@/components/JsonLd";
import { Reveal } from "@/components/Reveal";

type P = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const ctx = await siteCtx(locale);
  return pageMeta(ctx, { path: "/download", title: ctx.t("download.title"), description: ctx.t("download.sub") });
}

export default async function DownloadPage({ params }: P) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const ctx = await siteCtx(locale);
  const { t, mode, apps, base, settings } = ctx;
  const isNe = locale === "ne";

  return (
    <>
      <PageHero title={t("download.title")} sub={t("download.sub")} eyebrow={mode === "TEST" ? "BETA" : undefined} />
      <section className="section !pt-8">
        <div className="wrap">
          {mode === "TEST" && (
            <div className="mb-8 flex items-start gap-3 rounded-2xl border border-brand/30 bg-brand-soft p-4 text-mountain dark:border-brand/40 dark:bg-brand/15 dark:text-orange-100">
              <Icon name="warn" className="mt-0.5 h-5 w-5 shrink-0 text-brand-deeper" />
              <p className="text-sm sm:text-base">
                {t("download.test.banner")}{" "}
                <Link href={href(locale, "/beta")} className="font-semibold text-brand-deeper underline underline-offset-2">
                  {t("download.betaLink")}
                </Link>
              </p>
            </div>
          )}

          <div className="grid gap-8 lg:grid-cols-2">
            {apps.map((a, i) => {
              const cfg = a.slug === "guide" ? siteConfig.apps.guide : siteConfig.apps.user;
              const name = pick(locale, a.nameEn, a.nameNe);
              const latest = a.latestAndroid ?? a.latestIos;
              const sha = a.latestAndroid?.sha256 || cfg.sha256;
              const hasLiveApk = Boolean(a.latestAndroid?.hasFile || a.latestAndroid?.externalUrl || cfg.apkUrl);
              const versionText = latest
                ? `${latest.version} (build ${latest.buildNumber})`
                : hasLiveApk
                  ? `${cfg.version} (${isNe ? "बेटा APK उपलब्ध" : "Beta APK live"})`
                  : `${cfg.version} (${isNe ? "तयारी हुँदैछ" : "coming soon"})`;
              const sizeText = a.latestAndroid?.sizeBytes ? formatBytes(a.latestAndroid.sizeBytes) : cfg.size;
              const updatedText = latest ? formatDate(locale, latest.releasedAt) : cfg.updatedAt;

              const rows: [string, string][] = [
                [t("download.version"), versionText],
                [t("download.size"), sizeText],
                [t("download.updated"), updatedText],
                [t("download.minos"), `${a.minAndroid} · ${a.minIos}`],
                [t("download.languages"), t("download.languages.value")],
              ];
              return (
                <Reveal key={a.id} delay={i * 70} className="card !p-6 hover:!translate-y-0 sm:!p-8">
                  <div className="flex items-center gap-5">
                    <AppIcon url={a.iconUrl} name={name} slug={a.slug} size={76} />
                    <div>
                      <h2 className="text-2xl">{name}</h2>
                      <p className="mt-1 text-sm text-ink-soft sm:text-base">{pick(locale, a.descEn, a.descNe)}</p>
                    </div>
                  </div>

                  <dl className="mt-6 divide-y divide-stone-200/70 rounded-2xl bg-cream px-4 text-sm dark:divide-slate-800 dark:bg-slate-900">
                    {rows.map(([dt, dd]) => (
                      <div key={dt} className="flex justify-between gap-4 py-2.5">
                        <dt className="font-semibold text-ink-soft">{dt}</dt>
                        <dd className="text-right font-medium text-mountain dark:text-white">{digits(locale, dd)}</dd>
                      </div>
                    ))}
                  </dl>

                  {sha && (
                    <p className="mt-3 break-all rounded-xl bg-stone-100 p-3 font-mono text-[11px] text-stone-700 dark:bg-slate-900 dark:text-slate-300">
                      <strong>SHA-256:</strong> {sha}
                    </p>
                  )}

                  {a.screenshots.length > 0 && (
                    <div className="mt-6" role="group" aria-label={t("download.screens")}>
                      <div className="no-scrollbar -mx-2 flex snap-x gap-3 overflow-x-auto px-2 pb-2">
                        {a.screenshots.map((s, n) => (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img key={s} src={s} alt={`${name} ${t("download.screens")} ${n + 1}`} loading="lazy" width={128} height={256} className="h-60 w-auto shrink-0 snap-start rounded-2xl border border-stone-200 shadow-card dark:border-slate-700" />
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="mt-6 flex flex-wrap items-center justify-between gap-6">
                    <DownloadButtons
                      t={t}
                      locale={locale}
                      mode={mode}
                      app={a.slug as "user" | "guide"}
                      src={`download-${a.slug}`}
                      size="md"
                      hasDbAndroid={Boolean(a.latestAndroid?.hasFile || a.latestAndroid?.externalUrl || a.playStoreUrl)}
                      hasDbIos={Boolean(a.testflightUrl || a.latestIos?.externalUrl || a.appStoreUrl)}
                    />
                    <div className="hidden items-center gap-3 md:flex">
                      <QrCode url={`${base}/go/${a.slug}/auto?src=qr`} label={`${t("common.scan")} – ${name}`} size={104} />
                      <p className="max-w-[110px] text-xs font-medium text-ink-mute">{t("common.scan")}</p>
                    </div>
                  </div>
                  {mode === "TEST" && <p className="mt-3 text-xs text-ink-mute">{t("common.betaNote")}</p>}
                </Reveal>
              );
            })}
          </div>

          {/* Android install instructions ("allow install from unknown sources") */}
          <div className="mt-10 rounded-4xl border border-stone-200/80 bg-white p-6 shadow-card dark:border-slate-800 dark:bg-[#101C30] sm:p-8">
            <h2 className="flex items-center gap-3 text-2xl font-extrabold">
              <AndroidGlyph className="h-7 w-7 text-brand" />
              {t("beta.android.title")}
            </h2>
            <p className="mt-2 text-sm text-ink-soft">
              {isNe
                ? "Google Play बाहिरबाट बेटा APK इन्स्टल गर्दा यी सजिला चरणहरू अपनाउनुहोस्:"
                : "Follow these quick steps when installing the beta APK directly on Android:"}
            </p>
            <ol className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[1, 2, 3, 4].map((n) => (
                <li key={n} className="rounded-2xl bg-cream p-4 dark:bg-slate-900">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-mountain text-sm font-extrabold text-white dark:bg-brand">{n}</span>
                  <p className="mt-3 text-sm leading-relaxed text-ink-soft">{t(`beta.android.${n}` as "beta.android.1")}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {apps.map((a) => (
        <JsonLd
          key={a.id}
          data={{
            "@context": "https://schema.org",
            "@type": "MobileApplication",
            name: a.nameEn,
            description: a.descEn,
            applicationCategory: "TravelApplication",
            operatingSystem: "ANDROID, IOS",
            softwareVersion: (a.latestAndroid ?? a.latestIos)?.version || siteConfig.apps.user.version,
            inLanguage: ["en", "ne"],
            offers: { "@type": "Offer", price: "0", priceCurrency: "NPR" },
            publisher: { "@type": "Organization", name: settings.companyName },
          }}
        />
      ))}
    </>
  );
}
