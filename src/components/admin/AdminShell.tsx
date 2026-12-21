import Link from "next/link";
import type { User } from "@prisma/client";
import type { ReactNode } from "react";
import { can, type AdminModule } from "@/lib/auth";
import { logoutAction } from "@/app/admin/login/actions";
import { BrandLogo } from "@/components/BrandLogo";

type NavItem = { href: string; label: string; module: AdminModule; group: string };

const NAV: NavItem[] = [
  { href: "/admin", label: "Dashboard", module: "dashboard", group: "Overview" },
  { href: "/admin/builds", label: "Builds & distribution", module: "builds", group: "Apps & Releases" },
  { href: "/admin/manage/apps", label: "Apps & store URLs", module: "builds", group: "Apps & Releases" },
  { href: "/admin/content", label: "Page copy (EN / NE)", module: "content", group: "Content" },
  { href: "/admin/knowledge", label: "AI Knowledge (RAG)", module: "knowledge", group: "Content" },
  { href: "/admin/home", label: "Home sections", module: "home", group: "Content" },
  { href: "/admin/manage/destinations", label: "Destinations", module: "entities", group: "Content" },
  { href: "/admin/manage/sponsors", label: "Sponsors & ads", module: "entities", group: "Content" },
  { href: "/admin/manage/faqs", label: "FAQ questions", module: "entities", group: "Content" },
  { href: "/admin/manage/faq-categories", label: "FAQ categories", module: "entities", group: "Content" },
  { href: "/admin/manage/posts", label: "Blog posts", module: "entities", group: "Content" },
  { href: "/admin/manage/testimonials", label: "Testimonials", module: "entities", group: "Content" },
  { href: "/admin/manage/legal", label: "Legal pages", module: "legal", group: "Content" },
  { href: "/admin/support", label: "Live Support", module: "support", group: "Inbox" },
  { href: "/admin/leads", label: "Forms & leads", module: "leads", group: "Inbox" },
  { href: "/admin/manage/redirects", label: "Redirects", module: "redirects", group: "System" },
  { href: "/admin/settings", label: "Settings", module: "settings", group: "System" },
  { href: "/admin/users", label: "Users & roles", module: "users", group: "System" },
  { href: "/admin/activity", label: "Activity log", module: "activity", group: "System" },
];

export function AdminShell({ user, active, title, subtitle, actions, children }: { user: User; active: string; title: string; subtitle?: string; actions?: ReactNode; children: ReactNode }) {
  const allowed = NAV.filter((n) => can(user.role, n.module));
  const groups = Array.from(new Set(allowed.map((n) => n.group)));

  return (
    <div className="min-h-screen lg:flex">
      <aside className="border-b border-slate-200 bg-white lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-64 lg:shrink-0 lg:flex-col lg:border-b-0 lg:border-r">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <Link href="/admin" className="flex items-center gap-2">
            <BrandLogo logoUrl="/connect-logo.png" siteName="Connect" size="sm" />
          </Link>
          <Link href="/" target="_blank" className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600 hover:bg-brand-light hover:text-brand-deeper">
            View site ↗
          </Link>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4" aria-label="Admin navigation">
          {groups.map((g) => (
            <div key={g} className="mb-4">
              <p className="px-3 pb-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">{g}</p>
              <ul className="space-y-0.5">
                {allowed
                  .filter((n) => n.group === g)
                  .map((n) => {
                    const isCurrent = active === n.href;
                    return (
                      <li key={n.href}>
                        <Link
                          href={n.href}
                          className={`block rounded-xl px-3 py-2 text-sm font-semibold transition ${isCurrent ? "bg-brand text-white shadow-sm" : "text-slate-700 hover:bg-slate-100"}`}
                        >
                          {n.label}
                        </Link>
                      </li>
                    );
                  })}
              </ul>
            </div>
          ))}
        </nav>

        <div className="border-t border-slate-100 p-4 text-xs">
          <Link href="/admin/account" className="block rounded-xl p-2 hover:bg-slate-50">
            <p className="truncate font-bold text-slate-900">{user.name}</p>
            <p className="truncate text-slate-500">
              {user.email} · {user.role.replace("_", " ")}
            </p>
            <p className="mt-0.5 font-semibold text-brand-deeper">Account & 2FA →</p>
          </Link>
          <form action={logoutAction} className="mt-2">
            <button type="submit" className="w-full rounded-xl border border-slate-200 px-3 py-1.5 font-semibold text-slate-600 hover:bg-slate-100">
              Sign out
            </button>
          </form>
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="border-b border-slate-200 bg-white px-6 py-5 sm:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-extrabold text-slate-900">{title}</h1>
              {subtitle && <p className="mt-1 text-sm text-slate-500">{subtitle}</p>}
            </div>
            {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
          </div>
        </header>
        <main className="p-6 sm:p-8">{children}</main>
      </div>
    </div>
  );
}
