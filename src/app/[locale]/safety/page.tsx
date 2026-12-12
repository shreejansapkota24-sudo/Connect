import Link from "next/link";
import { notFound } from "next/navigation";
import { href, isLocale } from "@/lib/i18n";
import { siteCtx } from "@/lib/site";
import { simpleMeta } from "@/lib/seo";
import type { ContentKey } from "@/lib/content-defaults";
import { PageHero, SectionHead } from "@/components/PageHero";
import { IconBubble, Icon } from "@/components/Icon";
import { Reveal } from "@/components/Reveal";

type P = { params: Promise<{ locale: string }> };
export const generateMetadata = simpleMeta("/safety", "safety.title", "safety.sub");
const k = (s: string) => s as ContentKey;

export default async function SafetyPage({ params }: P) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const ctx = await siteCtx(locale);
  const { t, settings } = ctx;
  const icons = ["shield", "lock", "chat", "flag"];
  return (
    <>
      <PageHero title={t("safety.title")} sub={t("safety.sub")} />
      <section className="section !pt-6">
        <div className="wrap grid gap-6 md:grid-cols-2">
          {icons.map((ic, i) => (
            <Reveal key={ic} delay={i * 60} className="card !p-8">
              <IconBubble name={ic} />
              <h2 className="mt-5 text-2xl">{t(k(`safety.${i + 1}.title`))}</h2>
              <p className="mt-3 text-ink-soft">{t(k(`safety.${i + 1}.text`))}</p>
            </Reveal>
          ))}
        </div>
      </section>
      <section className="section bg-brand-soft">
        <div className="wrap max-w-3xl">
          <SectionHead title={t("safety.tips.title")} />
          <ul className="space-y-3">
            {[1, 2, 3, 4].map((n) => (
              <li key={n} className="flex items-center gap-3 rounded-2xl bg-white p-4 shadow-card">
                <Icon name="check" className="h-5 w-5 shrink-0 text-brand" strokeWidth={2.6} />
                {t(k(`safety.tip.${n}`))}
              </li>
            ))}
          </ul>
          <div className="mt-8 text-center">
            <Link href={href(locale, "/contact")} className="btn btn-primary">
              {t("safety.4.title")}
            </Link>
            <p className="mt-3 text-sm text-ink-soft">
              {t("contact.response")} {settings.responseTime} · {settings.supportEmail}
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
