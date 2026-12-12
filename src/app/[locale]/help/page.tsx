import Link from "next/link";
import { notFound } from "next/navigation";
import { href, isLocale, pick } from "@/lib/i18n";
import { siteCtx } from "@/lib/site";
import { simpleMeta } from "@/lib/seo";
import { loadPublic } from "@/lib/public-data";
import { PageHero } from "@/components/PageHero";
import { HelpSearch } from "@/components/HelpSearch";
import { Icon } from "@/components/Icon";
import { JsonLd } from "@/components/JsonLd";

type P = { params: Promise<{ locale: string }> };
export const generateMetadata = simpleMeta("/help", "help.title", "help.sub");

export default async function HelpPage({ params }: P) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const [ctx, data] = await Promise.all([siteCtx(locale), loadPublic()]);
  const { t } = ctx;
  const isNe = locale === "ne";
  const groups = data.faqs.filter((c) => c.faqs.length).map((c) => ({ id: c.id, name: pick(locale, c.nameEn, c.nameNe) }));
  const items = data.faqs.flatMap((c) => c.faqs.map((f) => ({ id: f.id, cat: c.id, q: pick(locale, f.questionEn, f.questionNe), a: pick(locale, f.answerEn, f.answerNe) })));

  return (
    <>
      <PageHero title={t("help.title")} sub={t("help.sub")} align="center" />
      <section className="section !pt-8">
        <div className="wrap">
          <HelpSearch groups={groups} items={items} placeholder={t("help.search")} noResults={t("help.noResults")} suggestionsLabel={t("help.suggestions")} />

          {/* Cancellation & Refund Policy quick reference */}
          <div className="mx-auto mt-12 max-w-3xl rounded-3xl border border-stone-200/80 bg-white p-6 shadow-card dark:border-slate-800 dark:bg-[#101C30]">
            <h2 className="flex items-center gap-2 text-xl font-extrabold">
              <Icon name="shield" className="h-5 w-5 text-brand" />
              {isNe ? "रद्द र फिर्ता नीति सारांश" : "Cancellation & Refund Summary"}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-soft">
              {isNe
                ? "७+ दिन अघि पूर्ण फिर्ता, ३–६ दिन अघि ५०% फिर्ता वा मिति सार्ने विकल्प, र गाइडले रद्द गरेमा १००% फिर्ता। विस्तृत सर्तका लागि सुरक्षा पृष्ठ हेर्नुहोस्।"
                : "Full refund 7+ days before departure, 50% refund or free reschedule 3–6 days prior, and 100% refund if a guide cancels."}
            </p>
            <Link href={`${href(locale, "/safety")}#cancellation`} className="mt-3 inline-flex items-center gap-1 text-sm font-bold text-brand-deeper hover:underline">
              {isNe ? "पूरा नीति हेर्नुहोस्" : "Read full cancellation summary"} →
            </Link>
          </div>

          <div className="mx-auto mt-10 max-w-3xl rounded-4xl bg-brand-soft p-8 text-center dark:bg-[#0E182B]">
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
