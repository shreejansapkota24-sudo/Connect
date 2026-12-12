import { siteConfig } from "@/config/site";
import type { Locale } from "@/lib/i18n";
import { Icon } from "./Icon";

/**
 * Displays official company credentials (PAN, Registration, Tourism Licence) and
 * the Documents & Licences gallery from config/site.ts. Never shows fake numbers:
 * empty values render an honest "Verification in progress" badge.
 */
export function DocumentsGallery({ locale }: { locale: Locale }) {
  const isNe = locale === "ne";
  const { legal, documents } = siteConfig;

  const regItems = [
    { label: isNe ? "कम्पनी दर्ता नं." : "Company Registration", value: legal.companyRegistration },
    { label: isNe ? "स्थायी लेखा नं. (PAN)" : "PAN Number", value: legal.panNumber },
    { label: isNe ? "पर्यटन इजाजतपत्र नं." : "Tourism Licence", value: legal.tourismLicence },
  ];

  return (
    <div className="space-y-6">
      {/* Legal registration status bar */}
      <div className="grid gap-4 sm:grid-cols-3">
        {regItems.map((item) => (
          <div key={item.label} className="rounded-2xl border border-stone-200/80 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#101C30]">
            <p className="text-xs font-bold uppercase tracking-wider text-ink-mute">{item.label}</p>
            {item.value ? (
              <p className="mt-1.5 font-mono text-base font-extrabold text-mountain dark:text-white">{item.value}</p>
            ) : (
              <span className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                <Icon name="clock" className="h-3.5 w-3.5" />
                {isNe ? "प्रमाणीकरण प्रक्रियामा" : "Verification in progress"}
              </span>
            )}
          </div>
        ))}
      </div>

      {/* Certificates / Documents gallery */}
      <div className="grid gap-5 md:grid-cols-3">
        {documents.map((doc) => {
          const isReady = doc.status === "verified" && Boolean(doc.fileUrl);
          return (
            <div key={doc.id} className="flex flex-col rounded-3xl border border-stone-200/80 bg-white p-5 shadow-card dark:border-slate-800 dark:bg-[#101C30]">
              <div className="flex aspect-[4/3] items-center justify-center overflow-hidden rounded-2xl border border-dashed border-stone-300 bg-cream p-4 text-center dark:border-slate-700 dark:bg-slate-900">
                {isReady ? (
                  doc.fileUrl.toLowerCase().endsWith(".pdf") ? (
                    <a href={doc.fileUrl} target="_blank" rel="noopener noreferrer" className="flex flex-col items-center gap-2 text-brand-deeper">
                      <Icon name="file" className="h-10 w-10" />
                      <span className="text-sm font-bold underline">{isNe ? "PDF प्रमाणपत्र हेर्नुहोस्" : "View PDF certificate"}</span>
                    </a>
                  ) : (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={doc.fileUrl} alt={isNe ? doc.nameNe : doc.nameEn} loading="lazy" className="h-full w-full object-contain" />
                  )
                ) : (
                  <div className="flex flex-col items-center gap-2 text-ink-mute">
                    <Icon name="shield" className="h-8 w-8 text-brand/60" />
                    <span className="text-xs font-semibold">{isNe ? "कागजात अपलोड हुन बाँकी (डेमो)" : "Certificate upload coming soon"}</span>
                  </div>
                )}
              </div>
              <h3 className="mt-4 text-base font-bold">{isNe ? doc.nameNe : doc.nameEn}</h3>
              <p className="mt-1 flex-1 text-xs text-ink-soft">{isNe ? doc.issuerNe : doc.issuerEn}</p>
              <div className="mt-3">
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold ${
                    isReady ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300" : "bg-stone-100 text-stone-600 dark:bg-slate-800 dark:text-slate-300"
                  }`}
                >
                  <Icon name={isReady ? "checkCircle" : "clock"} className="h-3 w-3" />
                  {isReady ? (isNe ? "प्रमाणित" : "Published") : isNe ? "चाँडै प्रकाशित हुँदैछ" : "Coming soon"}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
