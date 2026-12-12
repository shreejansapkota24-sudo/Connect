import { notFound } from "next/navigation";
import { isLocale } from "@/lib/i18n";
import { siteCtx } from "@/lib/site";
import { simpleMeta } from "@/lib/seo";
import { PageHero, SectionHead } from "@/components/PageHero";
import { DownloadButtons } from "@/components/DownloadButtons";
import { LazyExplainerVideo } from "@/components/DynamicHomeExtras";
import { Icon } from "@/components/Icon";
import type { ContentKey } from "@/lib/content-defaults";

type P = { params: Promise<{ locale: string }> };
export const generateMetadata = simpleMeta("/how-it-works", "how.title", "how.sub");
const k = (s: string) => s as ContentKey;

export default async function HowItWorks({ params }: P) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const ctx = await siteCtx(locale);
  const { t, mode } = ctx;
  const isNe = locale === "ne";

  const track = (p: "t" | "g", icons: string[], app: "user" | "guide", title: string) => (
    <div className="card !p-8 hover:!translate-y-0">
      <h2 className="text-2xl">{title}</h2>
      <ol className="mt-6 space-y-6">
        {[1, 2, 3, 4].map((n, i) => (
          <li key={n} className="relative flex gap-4">
            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand text-lg font-extrabold text-white">{n}</span>
            <div>
              <h3 className="flex items-center gap-2 text-lg font-bold">
                <Icon name={icons[i]} className="h-5 w-5 text-brand" />
                {t(k(`home.how.${p}.${n}.title`))}
              </h3>
              <p className="mt-1 text-ink-soft">{t(k(`home.how.${p}.${n}.text`))}</p>
            </div>
          </li>
        ))}
      </ol>
      <div className="mt-8">
        <DownloadButtons t={t} locale={locale} mode={mode} app={app} src={`how-${p}`} size="md" />
      </div>
    </div>
  );

  return (
    <>
      <PageHero title={t("how.title")} sub={t("how.sub")} />

      <section className="section !pb-8 !pt-8">
        <div className="wrap">
          <SectionHead
            eyebrow={isNe ? "६० सेकेन्ड भिडियो" : "60-Second Video"}
            title={isNe ? "Connect कसरी काम गर्छ — भिडियो हेर्नुहोस्" : "Watch how Connect works"}
          />
          <LazyExplainerVideo locale={locale} />
        </div>
      </section>

      <section className="section !pt-8">
        <div className="wrap grid gap-8 lg:grid-cols-2">
          {track("t", ["download", "search", "chat", "check"], "user", t("how.tourists"))}
          {track("g", ["download", "doc", "shield", "map"], "guide", t("how.guides"))}
        </div>
      </section>
    </>
  );
}
