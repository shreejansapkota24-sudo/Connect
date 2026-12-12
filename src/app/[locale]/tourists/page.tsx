import { notFound } from "next/navigation";
import { isLocale } from "@/lib/i18n";
import { siteCtx } from "@/lib/site";
import { simpleMeta } from "@/lib/seo";
import { loadPublic } from "@/lib/public-data";
import { PageHero, SectionHead } from "@/components/PageHero";
import { DownloadButtons } from "@/components/DownloadButtons";
import { FeatureGrid, HowBlock, DestinationCard } from "@/components/home";
import { Reveal } from "@/components/Reveal";

type P = { params: Promise<{ locale: string }> };
export const generateMetadata = simpleMeta("/tourists", "tourists.title", "tourists.sub");

export default async function TouristsPage({ params }: P) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const [ctx, data] = await Promise.all([siteCtx(locale), loadPublic()]);
  const { t, mode } = ctx;
  return (
    <>
      <PageHero title={t("tourists.title")} sub={t("tourists.sub")} eyebrow={t("common.nav.tourists")}>
        <DownloadButtons t={t} mode={mode} src="tourists-hero" showBetaNote />
      </PageHero>
      <section className="section">
        <div className="wrap">
          <SectionHead title={t("tourists.features")} />
          <FeatureGrid ctx={ctx} />
        </div>
      </section>
      <section className="section bg-slate-50">
        <div className="wrap">
          <SectionHead title={t("tourists.booking")} sub={t("home.how.sub")} />
          <HowBlock ctx={ctx} />
        </div>
      </section>
      {data.destinations.length > 0 && (
        <section className="section">
          <div className="wrap">
            <SectionHead title={t("home.dest.title")} sub={t("home.dest.sub")} />
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {data.destinations.slice(0, 4).map((d, i) => (
                <Reveal key={d.id} delay={i * 70}>
                  <DestinationCard d={d} ctx={ctx} />
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}
      <section className="section !pt-0">
        <div className="wrap flex justify-center">
          <DownloadButtons t={t} mode={mode} src="tourists-cta" align="center" />
        </div>
      </section>
    </>
  );
}
