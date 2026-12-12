/** Subtle Nepal-inspired visual accents: prayer-flag micro-strip and mountain-line SVG section divider. */

export function PrayerFlagAccent({ className = "" }: { className?: string }) {
  return (
    <div className={`grid h-[3px] w-full grid-cols-5 overflow-hidden ${className}`} aria-hidden="true">
      <span className="bg-[#1D4ED8]" />
      <span className="bg-stone-100 dark:bg-slate-200" />
      <span className="bg-[#DC2626]" />
      <span className="bg-[#15803D]" />
      <span className="bg-[#F59E0B]" />
    </div>
  );
}

export function MountainDivider({ className = "" }: { className?: string }) {
  return (
    <div className={`wrap overflow-hidden py-2 ${className}`} aria-hidden="true">
      <svg viewBox="0 0 1200 44" className="h-7 w-full text-stone-200 dark:text-slate-800" fill="none" preserveAspectRatio="none">
        <path
          d="M0 40 L210 40 L290 16 L355 30 L450 8 L535 32 L630 14 L710 34 L820 12 L910 34 L990 22 L1060 40 L1200 40"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}
