import { siteConfig } from "@/config/site";
import type { Locale } from "@/lib/i18n";

/**
 * Clean "Accepted Payments" bar using real official payment brand logos.
 * Clearly communicates that all bookings and payments happen inside the Connect mobile app (not on the website).
 */
export function PaymentMethodsSection({ locale }: { locale: Locale }) {
  const isNe = locale === "ne";
  const enabled = siteConfig.paymentMethods.filter((p) => p.enabled);
  if (!enabled.length) return null;

  return (
    <section className="border-y border-stone-200/70 bg-white py-12 dark:border-slate-800 dark:bg-[#0B1322]">
      <div className="wrap">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-stone-600 dark:text-slate-300">
            {isNe ? "स्वीकार गरिने भुक्तानी | एपभित्र" : "Accepted Payments | In-App"}
          </p>
          <p className="mt-2 text-sm text-ink-soft">
            {isNe
              ? "सबै बुकिङ र भुक्तानी कनेक्ट मोबाइल एपभित्रै सुरक्षित रूपमा गरिन्छ।"
              : "Every booking and payment happens securely inside the Connect mobile app."}
          </p>
        </div>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-4">
          {enabled.map((pm) => (
            <div
              key={pm.id}
              title={pm.name}
              className="flex h-14 min-w-[126px] items-center justify-center rounded-2xl border border-stone-200/90 bg-white px-5 py-2.5 shadow-sm transition hover:border-stone-300 dark:border-slate-700"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={pm.logoUrl} alt={pm.name} loading="lazy" className="max-h-8 w-auto max-w-[110px] object-contain" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
