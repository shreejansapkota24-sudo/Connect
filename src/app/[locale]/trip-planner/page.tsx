import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { href, isLocale } from "@/lib/i18n";
import { siteCtx } from "@/lib/site";
import { pageMeta } from "@/lib/seo";
import { PageHero } from "@/components/PageHero";
import { AiTripPlanner } from "@/components/AiTripPlanner";
import { Icon } from "@/components/Icon";

type P = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const ctx = await siteCtx(locale);
  return pageMeta(ctx, {
    path: "/trip-planner",
    title: locale === "ne" ? "AI नेपाल यात्रा योजनाकार" : "AI Nepal Trip Planner & Guide Matcher",
    description:
      locale === "ne"
        ? "गन्तव्य, दिन, बजेट, कठिनाइ र भाषा छानेर दिन-प्रतिदिनको मस्यौदा यात्रा तालिका र उपयुक्त प्रमाणित गाइड श्रेणी पत्ता लगाउनुहोस्।"
        : "Plan a custom draft Nepal itinerary by destination, days, difficulty, language, and group type, matched with the right verified local guide specialty.",
  });
}

export default async function TripPlannerPage({ params }: P) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const isNe = locale === "ne";

  return (
    <>
      <PageHero
        eyebrow={isNe ? "AI यात्रा सहायक" : "AI Trip Concierge"}
        title={isNe ? "आफ्नो नेपाल यात्रा योजना बनाउनुहोस्" : "Plan your Nepal trip in seconds"}
        sub={
          isNe
            ? "गन्तव्य, अवधि, समूह र भाषा छान्नुहोस्। हामी दिन-प्रतिदिनको मस्यौदा, अनुमति सूची र उपयुक्त स्थानीय गाइड श्रेणी सुझाव दिन्छौं।"
            : "Pick your destination, days, difficulty, and preferred language to get a draft itinerary, permits checklist, and matching verified guide specialty."
        }
      >
        <div className="flex flex-wrap gap-3">
          <Link href={href(locale, "/trips")} className="btn btn-outline text-sm">
            {isNe ? "नमुना यात्रा हेर्नुहोस्" : "Browse sample trips"}
            <Icon name="arrow" className="h-4 w-4" />
          </Link>
          <Link href={href(locale, "/destinations")} className="btn btn-outline text-sm">
            {isNe ? "गन्तव्य गाइड" : "Explore destinations"}
          </Link>
        </div>
      </PageHero>

      <section className="section !pt-10">
        <div className="wrap">
          <AiTripPlanner locale={locale} />
        </div>
      </section>
    </>
  );
}
