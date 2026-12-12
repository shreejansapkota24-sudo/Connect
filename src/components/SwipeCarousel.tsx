"use client";

import { useRef, useState, type ReactNode } from "react";

/**
 * Swipeable horizontal scroll-snap carousel on mobile with pagination dots,
 * transitioning seamlessly to a regular grid on desktop.
 */
export function SwipeCarousel({ items, desktopCols = "md:grid-cols-3", label }: { items: ReactNode[]; desktopCols?: string; label: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  function onScroll() {
    const el = ref.current;
    if (!el || !el.firstElementChild) return;
    const childW = (el.firstElementChild as HTMLElement).offsetWidth + 16;
    if (childW > 0) setActive(Math.min(items.length - 1, Math.max(0, Math.round(el.scrollLeft / childW))));
  }

  function jumpTo(i: number) {
    const el = ref.current;
    if (!el || !el.children[i]) return;
    (el.children[i] as HTMLElement).scrollIntoView({ behavior: "smooth", inline: "start", block: "nearest" });
  }

  return (
    <div>
      <div
        ref={ref}
        onScroll={onScroll}
        aria-label={label}
        className={`no-scrollbar -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 md:mx-0 md:grid md:overflow-visible md:px-0 md:pb-0 ${desktopCols}`}
      >
        {items.map((node, i) => (
          <div key={i} className="w-[82vw] max-w-[340px] shrink-0 snap-start md:w-auto md:max-w-none">
            {node}
          </div>
        ))}
      </div>

      {/* Pagination dots on mobile */}
      {items.length > 1 && (
        <div className="mt-4 flex justify-center gap-2 md:hidden" role="group" aria-label={label}>
          {items.map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => jumpTo(i)}
              aria-label={`Slide ${i + 1}`}
              aria-current={active === i ? "true" : undefined}
              className="inline-flex h-11 w-11 items-center justify-center"
            >
              <span className={`block h-2 rounded-full transition-all ${active === i ? "w-6 bg-brand" : "w-2 bg-stone-300 dark:bg-slate-700"}`} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
