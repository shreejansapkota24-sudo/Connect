/** Official Connect brand lockup (transparent CN pin mark + clean wordmark). Falls back to custom uploaded wordmark if admin changes logoUrl. */
export function BrandLogo({ logoUrl, siteName, dark = false, size = "md" }: { logoUrl: string; siteName: string; dark?: boolean; size?: "sm" | "md" | "lg" }) {
  const isOfficialMark = !logoUrl || logoUrl === "/connect-logo.png" || logoUrl === "/logo.svg";
  const box = size === "lg" ? "h-11 w-11" : size === "sm" ? "h-8 w-8" : "h-9 w-9 sm:h-10 sm:w-10";
  const text = size === "lg" ? "text-2xl" : size === "sm" ? "text-lg" : "text-xl sm:text-[22px]";

  if (!isOfficialMark) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={logoUrl} alt={siteName} className="h-9 w-auto sm:h-10" width={160} height={40} />
    );
  }

  return (
    <span className="inline-flex items-center gap-2">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/connect-logo.png" alt="" className={`${box} object-contain`} width={44} height={44} />
      <span className={`${text} font-extrabold tracking-tight ${dark ? "text-white" : "text-stone-900 dark:text-white"}`}>{siteName}</span>
    </span>
  );
}
