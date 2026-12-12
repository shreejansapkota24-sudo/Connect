import type { SponsorData } from "@/lib/data";

/** Auto-scrolling logo carousel (pure CSS, pauses on hover, static for reduced-motion users). */
export function SponsorMarquee({ sponsors }: { sponsors: SponsorData[] }) {
  if (sponsors.length === 0) return null;
  const many = sponsors.length > 3;
  const list = many ? [...sponsors, ...sponsors] : sponsors;
  return (
    <div className="relative overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]">
      <ul className={`flex w-max items-center gap-12 py-2 ${many ? "animate-marquee hover:[animation-play-state:paused] motion-reduce:animate-none" : "mx-auto"}`}>
        {list.map((s, i) => {
          const img = (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={s.logoUrl} alt={s.name} loading="lazy" className="h-12 w-auto max-w-[160px] object-contain grayscale transition hover:grayscale-0 sm:h-14" />
          );
          return (
            <li key={`${s.id}-${i}`} aria-hidden={i >= sponsors.length && many ? true : undefined}>
              {s.link ? (
                <a href={s.link} target="_blank" rel="noopener sponsored" aria-label={s.name} tabIndex={i >= sponsors.length && many ? -1 : 0}>
                  {img}
                </a>
              ) : (
                img
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
