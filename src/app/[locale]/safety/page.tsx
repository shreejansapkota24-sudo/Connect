import { notFound } from "next/navigation";
import { isLocale } from "@/lib/i18n";
import { siteCtx } from "@/lib/site";
import { simpleMeta } from "@/lib/seo";
import type { ContentKey } from "@/lib/content-defaults";
import { PageHero, SectionHead } from "@/components/PageHero";
import { DocumentsGallery } from "@/components/DocumentsGallery";
import { ReportProblemForm } from "@/components/forms";
import { IconBubble, Icon } from "@/components/Icon";
import { Reveal } from "@/components/Reveal";

type P = { params: Promise<{ locale: string }> };
export const generateMetadata = simpleMeta("/safety", "safety.title", "safety.sub");
const k = (s: string) => s as ContentKey;

export default async function SafetyPage({ params }: P) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const ctx = await siteCtx(locale);
  const { t } = ctx;
  const isNe = locale === "ne";
  const icons = ["shield", "lock", "chat", "flag"];

  const timeline = isNe
    ? [
        { step: "०१", title: "कागजात पेश", text: "गाइडले नागरिकता/राहदानी, गाइड इजाजतपत्र र स्पष्ट फोटो अपलोड गर्छन्।" },
        { step: "०२", title: "म्यानुअल समीक्षा", text: "हाम्रो टोलीले प्रत्येक कागजात र पहिचान म्यानुअली जाँच गर्छ।" },
        { step: "०३", title: "स्वीकृत", text: "जाँच पूरा भएपछि खाता स्वीकृत भई 'प्रमाणित' ब्याज प्राप्त हुन्छ।" },
        { step: "०४", title: "सक्रिय (Live)", text: "स्वीकृत गाइडले मात्र टुर प्रकाशित गर्न र बुकिङ लिन सक्छन्।" },
      ]
    : [
        { step: "01", title: "Submit documents", text: "Guides upload government ID, applicable guide licence, and a clear profile photo." },
        { step: "02", title: "Manual review", text: "Our Nepal operations team manually verifies identity and credentials, never auto-approved." },
        { step: "03", title: "Approved", text: "Once cleared, the account receives a Verified badge and unlocks tour creation." },
        { step: "04", title: "Live on Connect", text: "Only approved guides can appear in search, accept bookings and receive traveller reviews." },
      ];

  return (
    <>
      <PageHero eyebrow={isNe ? "विश्वास र सुरक्षा" : "Trust & Safety"} title={t("safety.title")} sub={t("safety.sub")} />

      {/* 4 pillars */}
      <section className="section !pt-10">
        <div className="wrap grid gap-6 md:grid-cols-2">
          {icons.map((ic, i) => (
            <Reveal key={ic} delay={i * 50} className="card !p-8">
              <IconBubble name={ic} />
              <h2 className="mt-5 text-2xl">{t(k(`safety.${i + 1}.title`))}</h2>
              <p className="mt-3 text-ink-soft">{t(k(`safety.${i + 1}.text`))}</p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Verification timeline */}
      <section className="section bg-cream/80 dark:bg-[#0E182B]" id="verification">
        <div className="wrap">
          <SectionHead
            eyebrow={isNe ? "गाइड प्रमाणीकरण प्रक्रिया" : "Guide Verification Timeline"}
            title={isNe ? "हामी हरेक गाइडलाई कसरी प्रमाणित गर्छौं" : "How every guide gets verified"}
          />
          <ol className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {timeline.map((step) => (
              <li key={step.step} className="card">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-mountain text-sm font-extrabold text-white dark:bg-brand">
                  {step.step}
                </span>
                <h3 className="mt-4 text-lg font-extrabold">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-soft">{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Protected bookings & trip changes */}
      <section className="section" id="cancellation">
        <div className="wrap max-w-4xl">
          <div className="rounded-3xl border border-stone-200/80 bg-white p-6 shadow-card dark:border-slate-800 dark:bg-[#101C30] sm:p-10">
            <span className="eyebrow">{isNe ? "सुरक्षित बुकिङ र परिवर्तन" : "Protected Bookings & Trip Changes"}</span>
            <h2 className="mt-3 text-2xl font-bold sm:text-3xl">
              {isNe ? "यात्रामा परिवर्तन वा समस्या आए के हुन्छ?" : "What happens if plans change or an issue arises"}
            </h2>
            <ul className="mt-5 space-y-3 text-sm leading-relaxed text-ink-soft sm:text-base">
              <li className="flex items-start gap-2.5">
                <Icon name="check" className="mt-1 h-4 w-4 shrink-0 text-brand" />
                <span>
                  {isNe
                    ? "हरेक बुकिङ पुष्टि गर्नुअघि रद्द तथा परिवर्तन सम्बन्धी सर्तहरू Connect मोबाइल एपभित्र स्पष्ट देखाइनेछ।"
                    : "Applicable cancellation and rescheduling terms will be shown clearly inside the Connect mobile app before you confirm any booking."}
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <Icon name="check" className="mt-1 h-4 w-4 shrink-0 text-brand" />
                <span>
                  {isNe
                    ? "सहमति भएको मिति, मार्ग र मूल्य सम्बन्धी सबै च्याट अभिलेख एपभित्रै सुरक्षित रहन्छन्।"
                    : "Keeping trip planning, dates, and price agreements inside Connect chat ensures a clear record protects both traveller and guide."}
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <Icon name="check" className="mt-1 h-4 w-4 shrink-0 text-brand" />
                <span>
                  {isNe
                    ? "मौसम अवरोध, गाइड रद्द वा विवाद आएमा काठमाडौँस्थित हाम्रो सहयोग टोलीले अभिलेख हेरेर निष्पक्ष समाधानमा मद्दत गर्छ।"
                    : "If weather disruptions, guide cancellations, or disputes occur, our Kathmandu support team reviews the in-app record to help resolve the situation fairly."}
                </span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* Documents & Licences gallery */}
      <section className="section bg-cream/80 dark:bg-[#0E182B]" id="documents">
        <div className="wrap">
          <SectionHead
            eyebrow={isNe ? "आधिकारिक दर्ता" : "Official Credentials"}
            title={isNe ? "कम्पनी कागजात तथा इजाजतपत्र" : "Documents & Licences"}
            sub={
              isNe
                ? "दर्ता र इजाजतपत्र कागजातहरू जारी हुनासाथ यहाँ सार्वजनिक गरिनेछ।"
                : "Company registration, PAN and tourism licence certificates will be published here once issued. No placeholder numbers are shown."
            }
          />
          <DocumentsGallery locale={locale} />
        </div>
      </section>

      {/* Travel safety tips + Report a Problem form */}
      <section className="section" id="report">
        <div className="wrap grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h2 className="text-2xl font-extrabold">{t("safety.tips.title")}</h2>
            <ul className="mt-5 space-y-3">
              {[1, 2, 3, 4].map((n) => (
                <li key={n} className="flex items-center gap-3 rounded-2xl border border-stone-200/80 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#101C30]">
                  <Icon name="check" className="h-5 w-5 shrink-0 text-brand" strokeWidth={2.5} />
                  <span className="text-sm font-medium">{t(k(`safety.tip.${n}`))}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-7">
            <div className="card !p-6 hover:!translate-y-0 sm:!p-8">
              <h2 className="text-2xl font-extrabold">{t("safety.4.title")}</h2>
              <p className="mb-6 mt-2 text-sm text-ink-soft">
                {isNe
                  ? "कुनै सुरक्षा चिन्ता, शंकास्पद प्रोफाइल वा बुकिङ समस्या भए यहाँ रिपोर्ट गर्नुहोस्।"
                  : "Have a safety concern, suspicious profile or booking issue? Report it directly to our safety team."}
              </p>
              <ReportProblemForm t={t} locale={locale} />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
