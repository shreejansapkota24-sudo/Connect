import Link from "next/link";
import { href, type Locale } from "@/lib/i18n";
import type { Ctx } from "@/lib/site";
import { DownloadButtons } from "./DownloadButtons";
import { NewsletterForm } from "./forms";
import { LangSwitch } from "./LangSwitch";
import { SocialIcon } from "./Icon";
import { BrandLogo } from "./BrandLogo";
import { ReplayIntroButton } from "./WelcomeIntro";

export function Footer({ ctx }: { ctx: Ctx }) {
  const { locale, t, settings, mode, apps } = ctx;
  const h = (p: string) => href(locale, p);
  const col = (title: string, links: [string, string][]) => (
    <div>
      <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400">{title}</h3>
      <ul className="mt-4 space-y-3">
        {links.map(([label, path]) => (
          <li key={path}>
            <Link href={h(path)} className="text-slate-200 transition hover:text-brand">
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
  const socials = (["facebook", "instagram", "tiktok", "youtube"] as const).filter((k) => settings[k]);
  const year = new Date().getFullYear();

  return (
    <footer className="bg-stone-950 text-stone-300">
      <div className="wrap pb-24 pt-14 sm:pb-20">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <BrandLogo logoUrl={settings.logoUrl} siteName={settings.siteName} dark size="lg" />
            <p className="mt-4 max-w-xs text-stone-300">{t("common.footer.tagline")}</p>
            <div className="mt-5 space-y-1 text-sm">
              <p>
                <a href={`mailto:${settings.contactEmail}`} className="hover:text-brand">
                  {settings.contactEmail}
                </a>
              </p>
              <p>{settings.phone}</p>
              <p className="whitespace-pre-line">{settings.address}</p>
            </div>
            {socials.length > 0 && (
              <div className="mt-5 flex gap-3">
                {socials.map((k) => (
                  <a key={k} href={settings[k]} target="_blank" rel="noopener noreferrer" aria-label={k} className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-brand">
                    <SocialIcon name={k} />
                  </a>
                ))}
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-5">
            {col(t("common.footer.explore"), [
              [t("common.nav.tourists"), "/tourists"],
              [t("common.nav.guides"), "/guides"],
              [t("common.nav.how"), "/how-it-works"],
              [t("common.link.destinations"), "/destinations"],
              [t("common.nav.download"), "/download"],
              [t("common.link.beta"), "/beta"],
            ])}
            {col(t("common.footer.company"), [
              [t("common.link.about"), "/about"],
              [t("common.link.safety"), "/safety"],
              [t("common.link.advertise"), "/advertise"],
              [t("common.link.blog"), "/blog"],
              [t("common.nav.help"), "/help"],
              [t("common.link.contact"), "/contact"],
            ])}
            {col(t("common.footer.legal"), [
              [t("common.link.terms"), "/terms"],
              [t("common.link.privacy"), "/privacy"],
              [t("common.link.delete"), "/delete-account"],
            ])}
          </div>

          <div className="lg:col-span-3">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400">{t("common.footer.apps")}</h3>
            <div className="mt-4 space-y-5">
              {apps.map((a) => (
                <div key={a.id}>
                  <p className="mb-2 text-sm font-semibold text-white">{locale === "ne" ? a.nameNe || a.nameEn : a.nameEn}</p>
                  <DownloadButtons t={t} mode={mode} app={a.slug as "user" | "guide"} src={`footer-${a.slug}`} size="md" variant="dark" className="!gap-2 [&_a]:!text-sm" />
                </div>
              ))}
              {apps.length === 0 && <DownloadButtons t={t} mode={mode} src="footer" size="md" />}
            </div>
          </div>
        </div>

        {settings.newsletterEnabled === "true" && (
          <div className="mt-12 rounded-3xl bg-white/5 p-6 sm:p-8">
            <div className="grid items-center gap-5 md:grid-cols-2">
              <p className="text-xl font-bold text-white">{t("common.newsletter.title")}</p>
              <NewsletterForm t={t} />
            </div>
          </div>
        )}

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-6 text-sm sm:flex-row sm:items-center">
          <p>
            © {year} {settings.companyName.replace(/\.$/, "")}. {t("common.footer.rights")}
          </p>
          <div className="flex flex-wrap items-center gap-5">
            <ReplayIntroButton label={locale === "ne" ? "परिचय पुनः हेर्नुहोस्" : "Replay intro"} />
            <LangSwitch locale={locale as Locale} className="!border-white/20 !bg-transparent [&_a]:!text-slate-200 [&_a[aria-current=true]]:!bg-brand [&_a[aria-current=true]]:!text-white" />
            <p className="text-slate-400">
              {t("common.footer.from")} <span className="font-extrabold tracking-wide text-white">CONNECT</span>
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
