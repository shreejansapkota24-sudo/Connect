import { siteConfig } from "@/config/site";
import type { Locale } from "@/lib/i18n";

export function PaymentMethodsSection({ locale }: { locale: Locale }) {
  const isNe = locale === "ne";
  const enabled = siteConfig.paymentMethods.filter((p) => p.enabled);
  if (!enabled.length) return null;

  return (
    <section className="border-y border-stone-200/70 bg-cream/70 py-12 dark:border-slate-800 dark:bg-[#0E182B]">
      <div className="wrap">
        <div className="text-center">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-ink-mute">
            {isNe ? "स्थानीय र अन्तर्राष्ट्रिय भुक्तानी समर्थन" : "Supported local & international payments"}
          </p>
          <p className="mt-1.5 text-sm text-ink-soft">
            {isNe ? "नेपालमा लोकप्रिय डिजिटल वालेट र कार्डमार्फत सुरक्षित बुकिङ" : "Built for Nepal's favourite digital wallets alongside international cards"}
          </p>
        </div>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          {enabled.map((pm) => (
            <div
              key={pm.id}
              className="flex items-center gap-2.5 rounded-2xl border border-stone-200 bg-white px-4 py-3 shadow-sm dark:border-slate-700 dark:bg-slate-900"
            >
              <span className="h-3 w-3 rounded-full" style={{ background: pm.accent }} aria-hidden="true" />
              <div>
                <p className="text-sm font-extrabold text-mountain dark:text-white">{pm.name}</p>
                <p className="text-[11px] text-ink-mute">{isNe ? pm.taglineNe : pm.taglineEn}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
