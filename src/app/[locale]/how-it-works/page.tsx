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
            title={isNe ? "Connect कसरी काम गर्छ, भिडियोमा हेर्नुहोस्" : "Watch how Connect works"}
            sub={
              isNe
                ? "यात्रु र स्थानीय गाइड दुवैका लागि पूरा प्रक्रिया अंग्रेजी र नेपालीमा।"
                : "A walkthrough for travellers and local guides, available in English and Nepali."
            }
          />
          <LazyExplainerVideo locale={locale} />
          <JsonLd
            data={{
              "@context": "https://schema.org",
              "@type": "VideoObject",
              name: "Meet Connect | Travel Nepal with Verified Local Guides",
              description: "Walkthrough explaining how travellers and verified local guides use Connect across Nepal.",
              thumbnailUrl: [`${base}${siteConfig.video.en.poster}`],
              uploadDate: "2026-12-12T00:00:00+05:45",
              duration: "PT1M44S",
              contentUrl: `${base}${siteConfig.video.en.src}`,
            }}
          />
        </div>
      </section>
    </>
  );
}
