import { siteConfig } from "@/config/site";
import type { Locale } from "@/lib/i18n";

/**
 * Clean "Accepted Payments" strip using the user's official logo files in /public/assets/payments/.
 * Displays ONLY eSewa, Khalti (merged with IME Pay), Mobile Banking, Visa, and Mastercard.
 */
export function PaymentMethodsSection({ locale }: { locale: Locale }) {
  const isNe = locale === "ne";
  const enabled = siteConfig.paymentMethods.filter((p) => p.enabled);
  if (!enabled.length) return null;

  return (
    <section className="border-y border-stone-200 bg-white py-12 dark:border-slate-800 dark:bg-[#0B1322]">
      <div className="wrap">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-stone-600 dark:text-slate-300">
            {isNe ? "स्वीकार गरिने भुक्तानी | एपभित्र" : "Accepted Payments | In-App"}
          </p>
          <p className="mt-2 text-sm text-ink-soft">
            {isNe
              ? "सबै बुकिङ र भुक्तानी कनेक्ट मोबाइल एपभित्र eSewa, Khalti, Mobile Banking, Visa र Mastercard बाट सुरक्षित रूपमा गरिन्छ।"
              : "All bookings and payments happen inside the Connect mobile app via eSewa, Khalti, Mobile Banking, Visa and Mastercard."}
          </p>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          {enabled.map((pm) => (
            <div
              key={pm.id}
              title={pm.name}
              className="flex h-16 min-w-[144px] items-center justify-center rounded-xl border border-stone-200 bg-white px-5 py-3 transition-colors hover:border-stone-300 dark:border-slate-700"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={pm.logoUrl}
                alt={pm.name}
                loading="lazy"
                className="h-9 w-auto max-w-[120px] object-contain"
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
