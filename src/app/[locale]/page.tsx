import type { Metadata } from "next";
import { isLocale } from "@/lib/i18n";
import { siteCtx } from "@/lib/site";
import { pageMeta } from "@/lib/seo";
import { getHomeSections } from "@/lib/settings";
import { loadPublic } from "@/lib/public-data";
import { renderHomeSection, HOME_FAQ_IDS } from "@/components/home";
import { SUPPORT_FAQS } from "@/data/support-faq";
import { JsonLd } from "@/components/JsonLd";
import { pick } from "@/lib/i18n";

type P = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const ctx = await siteCtx(locale);
  return pageMeta(ctx, { path: "/", title: ctx.t("misc.seo.home.title"), description: ctx.t("misc.seo.home.desc"), absoluteTitle: true });
}

export default async function HomePage({ params }: P) {
  const { locale } = await params;
  if (!isLocale(locale)) return null;
  const [ctx, sections, data] = await Promise.all([siteCtx(locale), getHomeSections(), loadPublic()]);
  const faqItems = HOME_FAQ_IDS.map((id) => SUPPORT_FAQS.find((f) => f.id === id)).filter((f): f is NonNullable<typeof f> => Boolean(f));

  return (
    <>
      {sections
        .filter((s) => s.visible)
        .map((s) => (
          <div key={s.id} id={s.id === "hero" ? undefined : s.id}>
            {renderHomeSection(s.id, ctx, data)}
          </div>
        ))}
      <JsonLd
        data={[
          { "@context": "https://schema.org", "@type": "WebSite", name: ctx.settings.siteName, url: ctx.base, inLanguage: locale },
          {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: faqItems.map((f) => ({
              "@type": "Question",
              name: pick(locale, f.qEn, f.qNe),
              acceptedAnswer: { "@type": "Answer", text: pick(locale, f.aEn, f.aNe) },
            })),
          },
        ]}
      />
    </>
  );
}
