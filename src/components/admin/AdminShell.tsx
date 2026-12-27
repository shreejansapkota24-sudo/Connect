import Link from "next/link";
import type { User } from "@prisma/client";
import type { ReactNode } from "react";
import { can, type AdminModule } from "@/lib/auth";
import { logoutAction } from "@/app/admin/login/actions";
import { AdminShellClient } from "./AdminShellClient";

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

export function AdminShell({
  user,
  active,
  title,
  subtitle,
  actions,
  children,
}: {
  user: User;
  active: string;
  title: string;
  subtitle?: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  const allowed = NAV.filter((n) => can(user.role, n.module)).map(({ href, label, group }) => ({ href, label, group }));
  const groups = Array.from(new Set(allowed.map((n) => n.group)));

  const userSummary = (
    <div className="border-t border-slate-100 p-4 text-xs">
      <Link href="/admin/account" className="block rounded-xl p-2 hover:bg-slate-50">
        <p className="truncate font-bold text-slate-900">{user.name}</p>
        <p className="truncate text-slate-500">
          {user.email} · {user.role.replace("_", " ")}
        </p>
        <p className="mt-0.5 font-semibold text-brand-deeper">Account & 2FA →</p>
      </Link>
      <form action={logoutAction} className="mt-2">
        <button type="submit" className="w-full rounded-xl border border-slate-200 px-3 py-1.5 font-semibold text-slate-600 transition hover:bg-slate-100">
          Sign out
        </button>
      </form>
    </div>
  );

  return (
    <AdminShellClient
      navItems={allowed}
      groups={groups}
      active={active}
      title={title}
      subtitle={subtitle}
      actions={actions}
      userSummary={userSummary}
    >
      {children}
    </AdminShellClient>
  );
}
