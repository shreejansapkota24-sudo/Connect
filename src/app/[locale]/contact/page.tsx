import { notFound } from "next/navigation";
import { isLocale } from "@/lib/i18n";
import { siteCtx } from "@/lib/site";
import { simpleMeta } from "@/lib/seo";
import { PageHero } from "@/components/PageHero";
import { ContactForm } from "@/components/forms";
import { Icon, SocialIcon } from "@/components/Icon";

type P = { params: Promise<{ locale: string }> };
export const generateMetadata = simpleMeta("/contact", "contact.title", "contact.sub");

export default async function ContactPage({ params }: P) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const { t, settings } = await siteCtx(locale);
  const isNe = locale === "ne";
  const socials = (["facebook", "instagram", "tiktok", "youtube"] as const).filter((k) => settings[k]);

  const soonBadge = (
    <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-bold text-amber-800 dark:bg-amber-950/60 dark:text-amber-200">
      {isNe ? "चाँडै थपिँदैछ" : "Coming soon"}
    </span>
  );

  const info: [string, string, React.ReactNode][] = [
    [
      "mail",
      t("contact.email"),
      settings.contactEmail ? (
        <a key="e" href={`mailto:${settings.contactEmail}`} className="font-semibold text-brand-deeper hover:underline">
          {settings.contactEmail}
        </a>
      ) : (
        soonBadge
      ),
    ],
    [
      "phone",
      t("contact.phone"),
      settings.phone ? (
        <a key="p" href={`tel:${settings.phone.replace(/[^+\d]/g, "")}`} className="font-semibold">
          {settings.phone}
        </a>
      ) : (
        soonBadge
      ),
    ],
    ["map", t("contact.address"), <span key="a" className="whitespace-pre-line">{settings.address}</span>],
    [
      "chat",
      t("contact.support"),
      <span key="s">
        {settings.supportEmail ? `${settings.supportEmail} · ` : ""}
        {t("contact.response")} {settings.responseTime}
      </span>,
    ],
  ];

  return (
    <>
      <PageHero title={t("contact.title")} sub={t("contact.sub")} />
      <section className="section !pt-8">
        <div className="wrap grid gap-10 lg:grid-cols-5">
          <div className="card !p-6 hover:!translate-y-0 sm:!p-8 lg:col-span-3">
            <ContactForm t={t} />
          </div>
          <aside className="space-y-4 lg:col-span-2">
            {info.map(([ic, label, val]) => (
              <div key={label} className="flex gap-4 rounded-3xl border border-stone-200/70 bg-cream p-5 dark:border-slate-800 dark:bg-[#101C30]">
                <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-brand-soft text-brand-deeper">
                  <Icon name={ic} />
                </span>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wide text-ink-mute">{label}</p>
                  <div className="mt-1 text-sm text-mountain dark:text-white">{val}</div>
                </div>
              </div>
            ))}
            {settings.whatsapp && (
              <a href={settings.whatsapp} target="_blank" rel="noopener noreferrer" className="btn btn-dark w-full">
                {t("contact.chat")}
              </a>
            )}
            {socials.length > 0 && (
              <div className="flex items-center gap-3 pt-2">
                <span className="text-sm font-semibold text-ink-soft">{t("contact.follow")}</span>
                {socials.map((s) => (
                  <a key={s} href={settings[s]} target="_blank" rel="noopener noreferrer" aria-label={s} className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-mountain text-white transition hover:bg-brand">
                    <SocialIcon name={s} />
                  </a>
                ))}
              </div>
            )}
          </aside>
        </div>
        {settings.mapsEmbed && (
          <div className="wrap mt-12">
            <iframe src={settings.mapsEmbed} title="Kathmandu Nepal Map" loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="h-80 w-full rounded-4xl border-0 shadow-card" />
          </div>
        )}
      </section>
    </>
  );
}
