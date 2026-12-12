import { notFound } from "next/navigation";
import { isLocale } from "@/lib/i18n";
import { siteCtx } from "@/lib/site";
import { simpleMeta } from "@/lib/seo";
import { getSponsors, type SponsorData } from "@/lib/data";
import type { ContentKey } from "@/lib/content-defaults";
import { PageHero, SectionHead } from "@/components/PageHero";
import { IconBubble } from "@/components/Icon";
import { SponsorForm } from "@/components/forms";
import { SponsorMarquee } from "@/components/SponsorMarquee";
import { Reveal } from "@/components/Reveal";

type P = { params: Promise<{ locale: string }> };
export const generateMetadata = simpleMeta("/advertise", "advertise.title", "advertise.sub");
const k = (s: string) => s as ContentKey;

export default async function AdvertisePage({ params }: P) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const ctx = await siteCtx(locale);
  const { t } = ctx;
  const sponsors: SponsorData[] = await getSponsors().catch(() => []);
  const banners = sponsors.filter((s) => s.bannerUrl);
  return (
    <>
      <PageHero title={t("advertise.title")} sub={t("advertise.sub")} />
      <section className="section !pt-6">
        <div className="wrap grid gap-5 md:grid-cols-3">
          {["users", "tag", "heart"].map((ic, i) => (
            <Reveal key={ic} delay={i * 60} className="card">
              <IconBubble name={ic} />
              <h2 className="mt-4 text-xl">{t(k(`advertise.${i + 1}.title`))}</h2>
              <p className="mt-2 text-ink-soft">{t(k(`advertise.${i + 1}.text`))}</p>
            </Reveal>
          ))}
        </div>
      </section>
      {sponsors.length > 0 && (
        <section className="section bg-slate-50">
          <div className="wrap">
            <SectionHead title={t("advertise.current")} />
            <SponsorMarquee sponsors={sponsors} />
            {banners.length > 0 && (
              <div className="mt-10 grid gap-5 md:grid-cols-2">
                {banners.map((s) => {
                  // eslint-disable-next-line @next/next/no-img-element
                  const img = <img src={s.bannerUrl} alt={s.name} loading="lazy" className="w-full rounded-3xl shadow-card" />;
                  return s.link ? (
                    <a key={s.id} href={s.link} target="_blank" rel="noopener sponsored">
                      {img}
                    </a>
                  ) : (
                    <div key={s.id}>{img}</div>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      )}
      <section className="section" id="enquiry">
        <div className="wrap max-w-3xl">
          <SectionHead title={t("advertise.form")} />
          <div className="card !p-8 hover:!translate-y-0">
            <SponsorForm t={t} />
          </div>
        </div>
      </section>
    </>
  );
}
