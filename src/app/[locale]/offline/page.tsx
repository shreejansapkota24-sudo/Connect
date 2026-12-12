import Link from "next/link";
import { notFound } from "next/navigation";
import { href, isLocale } from "@/lib/i18n";
import { PageHero } from "@/components/PageHero";

export default async function OfflinePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const isNe = locale === "ne";

  return (
    <PageHero
      align="center"
      eyebrow="OFFLINE"
      title={isNe ? "तपाईं अहिले अफलाइन हुनुहुन्छ" : "You appear to be offline"}
      sub={
        isNe
          ? "तपाईंको मोबाइल डाटा वा Wi-Fi जडान जाँच गरी पुनः प्रयास गर्नुहोस्।"
          : "Check your mobile data or Wi-Fi connection and reload to continue exploring Connect."
      }
    >
      <Link href={href(locale, "/")} className="btn btn-primary">
        {isNe ? "पुनः प्रयास गर्नुहोस्" : "Try again"}
      </Link>
    </PageHero>
  );
}
