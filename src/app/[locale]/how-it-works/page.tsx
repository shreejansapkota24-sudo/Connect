import { notFound } from "next/navigation";
import { isLocale } from "@/lib/i18n";
import { siteCtx } from "@/lib/site";
import { simpleMeta } from "@/lib/seo";
import { PageHero, SectionHead } from "@/components/PageHero";
import { HowBlock } from "@/components/home";
import { DownloadButtons } from "@/components/DownloadButtons";
import { LazyExplainerVideo } from "@/components/DynamicHomeExtras";
import { JsonLd } from "@/components/JsonLd";
import { siteConfig } from "@/config/site";

type P = { params: Promise<{ locale: string }> };
export const generateMetadata = simpleMeta("/how-it-works", "how.title", "how.sub");

export default async function HowItWorks({ params }: P) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const ctx = await siteCtx(locale);
  const { t, mode, base } = ctx;
  const isNe = locale === "ne";

  return (
    <>
      <PageHero title={t("how.title")} sub={t("how.sub")} />

      {/* Clean 4-column step cards (stacked cleanly on mobile) */}
      <section className="section">
        <div className="wrap">
          <HowBlock ctx={ctx} />
          <div className="mt-10 flex flex-wrap items-center gap-4">
            <DownloadButtons t={t} locale={locale} mode={mode} app="user" src="how-steps" size="md" />
          </div>
        </div>
      </section>

      {/* Video section cleanly aligned below step cards */}
      <section className="section border-t border-stone-200 bg-cream dark:border-slate-800 dark:bg-[#0E182B]" id="video">
        <div className="wrap">
          <SectionHead
            title={isNe ? "Connect Tourist एप गाइड (भिडियोमा हेर्नुहोस्)" : "Connect Tourist Android Beta Walkthrough"}
            sub={
              isNe
                ? "वास्तविक बेटा APK डाउनलोड, इन्स्टल र प्रयोग गर्ने चरणबद्ध तरिका नेपाली र अंग्रेजीमा।"
                : "Step-by-step guide using real Connect Tourist beta APK screens, in English and Nepali."
            }
          />
          <LazyExplainerVideo locale={locale} />
          <JsonLd
            data={{
              "@context": "https://schema.org",
              "@type": "VideoObject",
              name: "Connect Tourist Android Beta App Walkthrough (Real APK Guide)",
              description:
                "Step-by-step guide showing how to download, install, and test the Connect Tourist Android beta APK across Nepal.",
              thumbnailUrl: [`${base}${siteConfig.video.en.poster}`],
              uploadDate: "2026-12-29T00:00:00+05:45",
              duration: "PT2M4S",
              contentUrl: `${base}${siteConfig.video.en.src}`,
            }}
          />
        </div>
      </section>
    </>
  );
}
