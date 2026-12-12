import { notFound } from "next/navigation";
import { isLocale } from "@/lib/i18n";
import { siteCtx } from "@/lib/site";
import { simpleMeta } from "@/lib/seo";
import type { ContentKey } from "@/lib/content-defaults";
import { PageHero, SectionHead } from "@/components/PageHero";
import { DocumentsGallery } from "@/components/DocumentsGallery";
import { Photo } from "@/components/Photo";
import { Icon } from "@/components/Icon";

type P = { params: Promise<{ locale: string }> };
export const generateMetadata = simpleMeta("/about", "about.title", "about.sub");
const k = (s: string) => s as ContentKey;

export default async function AboutPage({ params }: P) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const ctx = await siteCtx(locale);
  const { t } = ctx;
  const isNe = locale === "ne";

  return (
    <>
      <PageHero title={t("about.title")} sub={t("about.sub")} />
      <section className="section !pt-8">
        <div className="wrap">
          <div className="relative aspect-[21/9] overflow-hidden rounded-4xl shadow-lift">
            <Photo src={t("about.image")} alt="" priority sizes="100vw" />
          </div>
          <div className="mt-14 grid gap-10 md:grid-cols-2">
            <div>
              <h2 className="h2">{t("about.mission.title")}</h2>
              <p className="lead mt-4">{t("about.mission.text")}</p>
            </div>
            <div>
              <h2 className="h2">{t("about.story.title")}</h2>
              <p className="lead mt-4">{t("about.story.text")}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="section bg-cream/80 dark:bg-[#0E182B]" id="documents">
        <div className="wrap">
          <SectionHead
            eyebrow={isNe ? "पारदर्शिता" : "Transparency"}
            title={isNe ? "कागजात तथा इजाजतपत्र" : "Documents & Licences"}
            sub={isNe ? "हाम्रो कानुनी दर्ता र पर्यटन इजाजतपत्र विवरण।" : "Our official registration and tourism compliance details."}
          />
          <DocumentsGallery locale={locale} />
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <h2 className="h2 mb-8 text-center">{t("about.team.title")}</h2>
          <div className="grid gap-5 sm:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div key={n} className="card text-center">
                <span className="mx-auto inline-flex h-20 w-20 items-center justify-center rounded-full bg-brand-soft text-brand-deeper">
                  <Icon name="users" className="h-9 w-9" />
                </span>
                <h3 className="mt-4 text-lg font-bold">{t(k(`about.team.${n}.name`))}</h3>
                <p className="text-ink-soft">{t(k(`about.team.${n}.role`))}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
