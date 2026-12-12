import { notFound } from "next/navigation";
import { isLocale, pick } from "@/lib/i18n";
import { siteCtx } from "@/lib/site";
import { simpleMeta } from "@/lib/seo";
import { loadPublic } from "@/lib/public-data";
import { PageHero } from "@/components/PageHero";
import { HelpSearch } from "@/components/HelpSearch";
import { JsonLd } from "@/components/JsonLd";
import Link from "next/link";
import { href } from "@/lib/i18n";

type P = { params: Promise<{ locale: string }> };
export const generateMetadata = simpleMeta("/help", "help.title", "help.sub");

export default async function HelpPage({ params }: P) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const [ctx, data] = await Promise.all([siteCtx(locale), loadPublic()]);
  const { t } = ctx;
  const groups = data.faqs.filter((c) => c.faqs.length).map((c) => ({ id: c.id, name: pick(locale, c.nameEn, c.nameNe) }));
  const items = data.faqs.flatMap((c) => c.faqs.map((f) => ({ id: f.id, cat: c.id, q: pick(locale, f.questionEn, f.questionNe), a: pick(locale, f.answerEn, f.answerNe) })));
  return (
    <>
      <PageHero title={t("help.title")} sub={t("help.sub")} align="center" />
      <section className="section !pt-6">
        <div className="wrap">
          <HelpSearch groups={groups} items={items} placeholder={t("help.search")} noResults={t("help.noResults")} suggestionsLabel={t("help.suggestions")} />
          <div className="mx-auto mt-14 max-w-3xl rounded-4xl bg-brand-soft p-8 text-center">
            <h2 className="text-2xl">{t("help.stillNeed")}</h2>
            <Link href={href(locale, "/contact")} className="btn btn-primary mt-4">
              {t("common.link.contact")}
            </Link>
          </div>
        </div>
      </section>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: items.slice(0, 30).map((i) => ({ "@type": "Question", name: i.q, acceptedAnswer: { "@type": "Answer", text: i.a } })),
        }}
      />
    </>
  );
}
