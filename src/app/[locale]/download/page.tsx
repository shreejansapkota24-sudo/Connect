import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { digits, formatBytes, formatDate, href, isLocale, pick } from "@/lib/i18n";
import { siteCtx } from "@/lib/site";
import { pageMeta } from "@/lib/seo";
import { PageHero } from "@/components/PageHero";
import { DownloadButtons } from "@/components/DownloadButtons";
import { QrCode } from "@/components/QrCode";
import { AppIcon } from "@/components/AppIcon";
import { Icon } from "@/components/Icon";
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

  return (
    <>
      <PageHero title={t("download.title")} sub={t("download.sub")} eyebrow={mode === "TEST" ? "BETA" : undefined} />
      <section className="section !pt-6">
        <div className="wrap">
          {mode === "TEST" && (
            <div className="mb-8 flex items-start gap-3 rounded-2xl border border-brand/30 bg-brand-soft p-4 text-slate-800">
              <Icon name="warn" className="mt-0.5 h-5 w-5 shrink-0 text-brand-deeper" />
              <p>
                {t("download.test.banner")}{" "}
                <Link href={href(locale, "/beta")} className="font-semibold text-brand-deeper underline underline-offset-2">
                  {t("download.betaLink")}
                </Link>
              </p>
            </div>
          )}

          <div className="grid gap-8 lg:grid-cols-2">
            {apps.map((a, i) => {
              const name = pick(locale, a.nameEn, a.nameNe);
              const latest = a.latestAndroid ?? a.latestIos;
              const rows: [string, string][] = [
                [t("download.version"), latest ? [a.latestAndroid && `Android ${a.latestAndroid.version} (${a.latestAndroid.buildNumber})`, a.latestIos && `iOS ${a.latestIos.version} (${a.latestIos.buildNumber})`].filter(Boolean).join(" · ") : t("download.noBuild")],
                [t("download.size"), a.latestAndroid?.sizeBytes ? formatBytes(a.latestAndroid.sizeBytes) : "–"],
                [t("download.updated"), latest ? formatDate(locale, latest.releasedAt) : "–"],
                [t("download.minos"), `${a.minAndroid} · ${a.minIos}`],
                [t("download.languages"), t("download.languages.value")],
              ];
              return (
                <Reveal key={a.id} delay={i * 80} className="card !p-8 hover:!translate-y-0">
                  <div className="flex items-center gap-5">
                    <AppIcon url={a.iconUrl} name={name} slug={a.slug} size={76} />
                    <div>
                      <h2 className="text-2xl">{name}</h2>
                      <p className="mt-1 text-ink-soft">{pick(locale, a.descEn, a.descNe)}</p>
                    </div>
                  </div>

                  <dl className="mt-6 divide-y divide-slate-100 rounded-2xl bg-slate-50 px-4 text-sm">
                    {rows.map(([dt, dd]) => (
                      <div key={dt} className="flex justify-between gap-4 py-2.5">
                        <dt className="font-semibold text-slate-600">{dt}</dt>
                        <dd className="text-right text-slate-900">{digits(locale, dd)}</dd>
                      </div>
                    ))}
                  </dl>

                  {a.screenshots.length > 0 && (
                    <div className="mt-6" role="group" aria-label={t("download.screens")}>
                      <div className="-mx-2 flex snap-x gap-3 overflow-x-auto px-2 pb-2">
                        {a.screenshots.map((s, n) => (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img key={s} src={s} alt={`${name} ${t("download.screens")} ${n + 1}`} loading="lazy" className="h-64 w-auto shrink-0 snap-start rounded-2xl border border-slate-200 shadow-card" />
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="mt-6 flex flex-wrap items-center justify-between gap-6">
                    <DownloadButtons t={t} mode={mode} app={a.slug as "user" | "guide"} src={`download-${a.slug}`} size="md" />
                    <div className="hidden items-center gap-3 md:flex">
                      <QrCode url={`${base}/go/${a.slug}/auto?src=qr`} label={`${t("common.scan")} – ${name}`} size={112} />
                      <p className="max-w-[110px] text-xs font-medium text-ink-mute">{t("common.scan")}</p>
                    </div>
                  </div>
                  {mode === "TEST" && <p className="mt-3 text-sm text-ink-mute">{t("common.betaNote")}</p>}
                </Reveal>
              );
            })}
          </div>
          {apps.length === 0 && <p className="rounded-3xl bg-slate-50 p-10 text-center text-ink-soft">{t("download.noBuild")}</p>}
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
            softwareVersion: (a.latestAndroid ?? a.latestIos)?.version,
            inLanguage: ["en", "ne"],
            offers: { "@type": "Offer", price: "0", priceCurrency: "NPR" },
            publisher: { "@type": "Organization", name: settings.companyName },
          }}
        />
      ))}
    </>
  );
}
