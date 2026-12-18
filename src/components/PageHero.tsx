import type { ReactNode } from "react";

export function PageHero({ eyebrow, title, sub, children, align = "left" }: { eyebrow?: string; title: string; sub?: string; children?: ReactNode; align?: "left" | "center" }) {
  return (
    <section className="border-b border-stone-200 bg-cream dark:border-slate-800 dark:bg-[#0E182B]">
      <div className={`wrap relative py-14 sm:py-20 ${align === "center" ? "text-center" : ""}`}>
        {eyebrow && <span className="eyebrow mb-4">{eyebrow}</span>}
        <h1 className={`h1 max-w-4xl ${align === "center" ? "mx-auto" : ""}`}>{title}</h1>
        {sub && <p className={`lead mt-5 max-w-2xl ${align === "center" ? "mx-auto" : ""}`}>{sub}</p>}
        {children && <div className="mt-8">{children}</div>}
      </div>
    </section>
  );
}

export function SectionHead({ title, sub, eyebrow, center = true }: { title: string; sub?: string; eyebrow?: string; center?: boolean }) {
  return (
    <div className={`mb-12 max-w-2xl ${center ? "mx-auto text-center" : ""}`}>
      {eyebrow && <span className="eyebrow mb-3">{eyebrow}</span>}
      <h2 className="h2">{title}</h2>
      {sub && <p className="lead mt-3.5">{sub}</p>}
    </div>
  );
}
