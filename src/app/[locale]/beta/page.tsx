import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { digits, formatBytes, formatDate, isLocale, pick, href } from "@/lib/i18n";
import { siteCtx } from "@/lib/site";
import { pageMeta } from "@/lib/seo";
import { hasBetaAccess } from "@/lib/beta";
import { resolveTarget, type Platform } from "@/lib/distribution";
import type { AppData, BuildData } from "@/lib/data";
import { PageHero, SectionHead } from "@/components/PageHero";
import { Icon, AndroidGlyph, AppleGlyph } from "@/components/Icon";
import { AppIcon } from "@/components/AppIcon";
import { BetaFeedbackForm, IosInviteForm } from "@/components/forms";
import { unlockBeta } from "./actions";
import Link from "next/link";

type P = { params: Promise<{ locale: string }>; searchParams: Promise<{ bad?: string }> };

export async function generateMetadata({ params }: Pick<P, "params">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const ctx = await siteCtx(locale);
  return { ...pageMeta(ctx, { path: "/beta", title: ctx.t("beta.title"), description: ctx.t("beta.sub") }), robots: { index: false, follow: true } };
}

function buildTarget(app: AppData, b: BuildData): string | null {
  const platform: Platform = b.platform === "ANDROID" ? "android" : "ios";
  // The beta page always links to the *test* builds, whatever the public distribution mode is.
  return resolveTarget({ ...app, latestAndroid: platform === "android" ? b : app.latestAndroid, latestIos: platform === "ios" ? b : app.latestIos }, platform, "TEST")?.url ?? null;
}

export default async function BetaPage({ params, searchParams }: P) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const { bad } = await searchParams;
  const ctx = await siteCtx(locale);
  const { t, settings, apps } = ctx;

  // Beta page switched off in admin (e.g. after going live)
  if (settings.betaPageVisible !== "true") {
    return (
      <PageHero title={t("beta.title")} sub={t("beta.hidden")}>
        <Link href={href(locale, "/download")} className="btn btn-primary">
          {t("common.nav.download")}
        </Link>
      </PageHero>
    );
  }

  // Invite-code gate
  if (!(await hasBetaAccess(settings))) {
    return (
      <>
        <PageHero title={t("beta.title")} sub={t("beta.sub")} />
        <section className="section !pt-6">
          <div className="wrap max-w-lg">
            <form action={unlockBeta} className="card !p-8 hover:!translate-y-0">
              <div className="flex items-center gap-3">
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-light text-brand-deeper">
                  <Icon name="lock" />
                </span>
                <h2 className="text-2xl">{t("beta.gate.title")}</h2>
              </div>
              <p className="mt-3 text-ink-soft">{t("beta.gate.text")}</p>
              <input type="hidden" name="locale" value={locale} />
              <label htmlFor="code" className="label mt-5">
                Code
              </label>
              <input id="code" name="code" required autoComplete="off" className="field" />
              {bad && (
                <p role="alert" className="mt-3 text-sm font-medium text-red-600">
                  {t("beta.gate.wrong")}
                </p>
              )}
              <button className="btn btn-primary mt-5 w-full">{t("beta.gate.button")}</button>
            </form>
          </div>
        </section>
      </>
    );
  }

  const notes = (b: BuildData) => pick(locale, b.notesEn, b.notesNe);

  return (
    <>
      <PageHero title={t("beta.title")} sub={t("beta.sub")} eyebrow="BETA" />

      <section className="wrap -mt-2 pb-4">
        <div role="note" className="flex items-start gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-amber-900">
          <Icon name="warn" className="mt-0.5 h-5 w-5 shrink-0" />
          <p className="font-medium">{t("beta.disclaimer")}</p>
        </div>
      </section>

      {/* Latest builds */}
      <section className="section !pt-10" id="latest">
        <div className="wrap">
          <SectionHead title={t("beta.latest")} center={false} />
          <div className="grid gap-6 lg:grid-cols-2">
            {apps.map((a) => (
              <div key={a.id} className="card !p-7 hover:!translate-y-0">
                <div className="flex items-center gap-4">
                  <AppIcon url={a.iconUrl} name={pick(locale, a.nameEn, a.nameNe)} slug={a.slug} size={56} />
                  <h3 className="text-xl">{pick(locale, a.nameEn, a.nameNe)}</h3>
                </div>
                <div className="mt-5 space-y-4">
                  {(["ANDROID", "IOS"] as const).map((p) => {
                    const b = p === "ANDROID" ? a.latestAndroid : a.latestIos;
                    const url = b ? buildTarget(a, b) : p === "IOS" ? a.testflightUrl || null : null;
                    const Glyph = p === "ANDROID" ? AndroidGlyph : AppleGlyph;
                    return (
                      <div key={p} className="rounded-2xl bg-slate-50 p-4">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <Glyph className="h-6 w-6 text-slate-700" />
                            <div>
                              <p className="font-bold">{p === "ANDROID" ? "Android (APK)" : "iOS (TestFlight)"}</p>
                              {b ? (
                                <p className="text-sm text-ink-soft">
                                  v{b.version} · {t("beta.build")} {digits(locale, b.buildNumber)} · {formatDate(locale, b.releasedAt)}
                                  {b.sizeBytes ? ` · ${formatBytes(b.sizeBytes)}` : ""}
                                </p>
                              ) : (
                                <p className="text-sm text-ink-mute">{t("download.noBuild")}</p>
                              )}
                            </div>
                          </div>
                          {url ? (
                            <a href={url} rel="nofollow" className="btn btn-primary !px-5 !py-2.5 text-sm">
                              {p === "ANDROID" ? t("common.android.test") : t("common.ios.test")}
                            </a>
                          ) : p === "IOS" ? (
                            <a href="#ios-invite" className="btn btn-outline !px-5 !py-2.5 text-sm">
                              {t("beta.ios.invite")}
                            </a>
                          ) : null}
                        </div>
                        {b?.mandatory && <p className="mt-2 inline-block rounded-full bg-red-100 px-3 py-1 text-xs font-bold text-red-700">{t("beta.mandatory")}</p>}
                        {b?.sha256 && p === "ANDROID" && (
                          <p className="mt-3 break-all text-xs text-ink-mute">
                            <span className="font-semibold">{t("beta.checksum")}:</span> <code className="font-mono">{b.sha256}</code>
                          </p>
                        )}
                        {b && (notes(b) || b.knownIssues) && (
                          <div className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
                            {notes(b) && (
                              <div>
                                <p className="font-semibold">{t("beta.whatsnew")}</p>
                                <p className="mt-1 whitespace-pre-line text-ink-soft">{notes(b)}</p>
                              </div>
                            )}
                            {b.knownIssues && (
                              <div>
                                <p className="font-semibold">{t("beta.known")}</p>
                                <p className="mt-1 whitespace-pre-line text-ink-soft">{b.knownIssues}</p>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
          {settings.easUrl && (
            <p className="mt-6 text-sm text-ink-soft">
              {t("beta.eas")}:{" "}
              <a href={settings.easUrl} className="font-semibold text-brand-deeper underline" rel="noopener noreferrer" target="_blank">
                {settings.easUrl}
              </a>
            </p>
          )}
        </div>
      </section>

      {/* Install guides */}
      <section className="section bg-slate-50" id="install">
        <div className="wrap grid gap-8 lg:grid-cols-2">
          <div className="card !p-8 hover:!translate-y-0">
            <h2 className="flex items-center gap-3 text-2xl">
              <AndroidGlyph className="h-7 w-7 text-brand" />
              {t("beta.android.title")}
            </h2>
            <ol className="mt-6 space-y-4">
              {[1, 2, 3, 4].map((n) => (
                <li key={n} className="flex gap-4">
                  <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-900 font-bold text-white">{n}</span>
                  <p className="pt-0.5 text-ink-soft">{t(`beta.android.${n}` as "beta.android.1")}</p>
                </li>
              ))}
            </ol>
          </div>
          <div className="card !p-8 hover:!translate-y-0">
            <h2 className="flex items-center gap-3 text-2xl">
              <AppleGlyph className="h-7 w-7 text-brand" />
              {t("beta.ios.title")}
            </h2>
            <ol className="mt-6 space-y-4">
              {[1, 2, 3].map((n) => (
                <li key={n} className="flex gap-4">
                  <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-900 font-bold text-white">{n}</span>
                  <p className="pt-0.5 text-ink-soft">{t(`beta.ios.${n}` as "beta.ios.1")}</p>
                </li>
              ))}
            </ol>
            <div id="ios-invite" className="mt-8 scroll-mt-28 rounded-2xl bg-brand-soft p-5">
              <h3 className="text-lg font-bold">{t("beta.ios.invite")}</h3>
              <p className="mb-4 mt-1 text-sm text-ink-soft">{t("beta.ios.invite.sub")}</p>
              <IosInviteForm t={t} />
            </div>
          </div>
        </div>
      </section>

      {/* Archive */}
      {apps.some((a) => a.builds.length > 1) && (
        <section className="section !pb-8">
          <div className="wrap">
            <SectionHead title={t("beta.archive")} center={false} />
            <div className="space-y-6">
              {apps.map((a) => {
                const latestIds = new Set([a.latestAndroid?.id, a.latestIos?.id]);
                const older = a.builds.filter((b) => !latestIds.has(b.id));
                if (!older.length) return null;
                return (
                  <div key={a.id}>
                    <h3 className="mb-3 text-lg">{pick(locale, a.nameEn, a.nameNe)}</h3>
                    <div className="space-y-2">
                      {older.map((b) => {
                        const url = buildTarget(a, b);
                        return (
                          <details key={b.id} className="rounded-2xl border border-slate-200 bg-white p-4">
                            <summary className="flex cursor-pointer flex-wrap items-center justify-between gap-2 font-semibold">
                              <span>
                                {b.platform === "ANDROID" ? "Android" : "iOS"} v{b.version} ({digits(locale, b.buildNumber)})
                              </span>
                              <span className="text-sm font-normal text-ink-mute">{formatDate(locale, b.releasedAt)}</span>
                            </summary>
                            <div className="mt-3 space-y-2 text-sm text-ink-soft">
                              {notes(b) && <p className="whitespace-pre-line">{notes(b)}</p>}
                              {b.knownIssues && (
                                <p className="whitespace-pre-line">
                                  <strong>{t("beta.known")}:</strong> {b.knownIssues}
                                </p>
                              )}
                              {b.sha256 && <p className="break-all font-mono text-xs">SHA-256: {b.sha256}</p>}
                              {url && (
                                <a href={url} rel="nofollow" className="btn btn-outline !px-4 !py-2 text-sm">
                                  {b.platform === "ANDROID" ? t("common.android.test") : t("common.ios.test")} {b.sizeBytes ? `(${formatBytes(b.sizeBytes)})` : ""}
                                </a>
                              )}
                            </div>
                          </details>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Feedback */}
      <section className="section" id="feedback">
        <div className="wrap max-w-3xl">
          <SectionHead title={t("beta.feedback.title")} sub={t("beta.feedback.sub")} />
          <div className="card !p-8 hover:!translate-y-0">
            <BetaFeedbackForm t={t} />
          </div>
        </div>
      </section>
    </>
  );
}
