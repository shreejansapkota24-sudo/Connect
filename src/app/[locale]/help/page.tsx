import Link from "next/link";
import { notFound } from "next/navigation";
import { href, isLocale, pick } from "@/lib/i18n";
import { siteCtx } from "@/lib/site";
import { simpleMeta } from "@/lib/seo";
import { SUPPORT_FAQ_CATEGORIES, SUPPORT_FAQS } from "@/data/support-faq";
import { PageHero } from "@/components/PageHero";
import { HelpSearch } from "@/components/HelpSearch";
import { OpenAgentButton } from "@/components/OpenAgentButton";
import { Icon } from "@/components/Icon";
import { JsonLd } from "@/components/JsonLd";

type P = { params: Promise<{ locale: string }> };
export const generateMetadata = simpleMeta("/help", "help.title", "help.sub");

export default async function HelpPage({ params }: P) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const ctx = await siteCtx(locale);
  const { t } = ctx;
  const isNe = locale === "ne";

  const groups = SUPPORT_FAQ_CATEGORIES.map((c) => ({
    id: c.id,
    name: pick(locale, c.labelEn, c.labelNe),
  }));

  const items = SUPPORT_FAQS.map((f) => ({
    id: f.id,
    cat: f.category,
    q: pick(locale, f.qEn, f.qNe),
    a: pick(locale, f.aEn, f.aNe),
  }));

  return (
    <>
      <PageHero
        eyebrow={isNe ? "सहायता र जानकारी" : "Help & FAQ"}
        title={t("help.title")}
        sub={
          isNe
            ? `यात्रु र स्थानीय गाइडका लागि ${SUPPORT_FAQS.length} स्पष्ट प्रश्न र उत्तरहरू, विषयअनुसार वर्गीकृत।`
            : `Clear answers for travellers and local guides, organised by topic and synced with Connect AI.`
        }
        align="center"
      />
      <section className="section !pt-10">
        <div className="wrap">
          <HelpSearch
            groups={groups}
            items={items}
            placeholder={t("help.search")}
            noResults={t("help.noResults")}
            allLabel={isNe ? "सबै विषय" : "All topics"}
            talkAgentLabel={isNe ? "मानव एजेन्टसँग कुरा गर्नुहोस्" : "Talk with a Human Agent"}
          />

          <div className="mx-auto mt-12 max-w-3xl rounded-2xl border border-stone-200 bg-white p-6 shadow-card dark:border-slate-800 dark:bg-[#101C30]">
            <h2 className="flex items-center gap-2 text-xl font-bold">
              <Icon name="shield" className="h-5 w-5 text-brand" />
              {isNe ? "बुकिङ र रद्द सम्बन्धी जानकारी" : "Bookings and cancellation note"}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-soft sm:text-base">
              {isNe
                ? "हरेक बुकिङका लागि रद्द र फिर्ता सम्बन्धी सर्तहरू Connect मोबाइल एपभित्र पुष्टि गर्नुअघि नै स्पष्ट देखाइनेछ। विस्तृत जानकारीका लागि सुरक्षा पृष्ठ हेर्नुहोस्।"
                : "Applicable cancellation and refund terms will be displayed clearly inside the Connect mobile app before any booking is confirmed."}
            </p>
            <Link href={href(locale, "/safety")} className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-deeper hover:underline dark:text-orange-300">
              {isNe ? "सुरक्षा पृष्ठ हेर्नुहोस्" : "Read safety & verification"}
              <Icon name="arrow" className="h-4 w-4" />
            </Link>
          </div>

          <div className="mx-auto mt-10 max-w-3xl rounded-2xl border border-brand/25 bg-brand-soft p-8 text-center dark:border-brand/30 dark:bg-[#0E182B]">
            <h2 className="text-2xl font-bold">{t("help.stillNeed")}</h2>
            <p className="mx-auto mt-2 max-w-xl text-sm text-ink-soft sm:text-base">
              {isNe
                ? "हाम्रो मानव सहयोग टोलीसँग जोडिनुहोस् वा सम्पर्क फारममार्फत सन्देश पठाउनुहोस्।"
                : "Connect directly with our human support queue or send us a message from the Contact page."}
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <OpenAgentButton label={isNe ? "मानव एजेन्टसँग कुरा गर्नुहोस्" : "Talk with a Human Agent"} />
              <Link href={href(locale, "/contact")} className="btn btn-outline">
                {t("common.link.contact")}
              </Link>
            </div>
          </div>
        </div>
      </section>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: items.map((i) => ({
            "@type": "Question",
            name: i.q,
            acceptedAnswer: { "@type": "Answer", text: i.a },
          })),
        }}
      />
    </>
  );
}
