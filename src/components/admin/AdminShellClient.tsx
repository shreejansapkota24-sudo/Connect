"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import {
  Activity,
  ArrowLeftRight,
  BookOpen,
  FileText,
  FolderOpen,
  HelpCircle,
  Home,
  Inbox,
  LayoutDashboard,
  MapPin,
  Megaphone,
  Menu,
  MessageSquareQuote,
  MessagesSquare,
  Package,
  Scale,
  Settings,
  Smartphone,
  Users,
  X,
} from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";

export type AdminNavItemDTO = {
  href: string;
  label: string;
  group: string;
};

function iconFor(href: string) {
  if (href === "/admin") return LayoutDashboard;
  if (href === "/admin/builds") return Package;
  if (href === "/admin/manage/apps") return Smartphone;
  if (href === "/admin/content") return FileText;
  if (href === "/admin/knowledge") return BookOpen;
  if (href === "/admin/home") return Home;
  if (href === "/admin/manage/destinations") return MapPin;
  if (href === "/admin/manage/sponsors") return Megaphone;
  if (href === "/admin/manage/faqs" || href === "/admin/manage/faq-categories") return HelpCircle;
  if (href === "/admin/manage/posts") return FolderOpen;
  if (href === "/admin/manage/testimonials") return MessageSquareQuote;
  if (href === "/admin/manage/legal") return Scale;
  if (href === "/admin/support") return MessagesSquare;
  if (href === "/admin/leads") return Inbox;
  if (href === "/admin/manage/redirects") return ArrowLeftRight;
  if (href === "/admin/settings") return Settings;
  if (href === "/admin/users") return Users;
  if (href === "/admin/activity") return Activity;
  return FileText;
}

export function AdminShellClient({
  navItems,
  groups,
  active,
  title,
  subtitle,
  actions,
  userSummary,
  children,
}: {
  navItems: AdminNavItemDTO[];
  groups: string[];
  active: string;
  title: string;
  subtitle?: string;
  actions?: ReactNode;
  userSummary: ReactNode;
  children: ReactNode;
}) {
  const pathname = usePathname() || active;
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [pendingHref, setPendingHref] = useState<string | null>(null);

  // Clear optimistic pending indicator the moment Next.js commits the new route
  useEffect(() => {
    setPendingHref(null);
    setDrawerOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDrawerOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drawerOpen]);

  const currentActive = pendingHref || pathname || active;

  const renderNav = () => (
    <nav className="flex-1 overflow-y-auto px-3 py-4" aria-label="Admin navigation">
      {groups.map((g) => (
        <div key={g} className="mb-4">
          <p className="px-3 pb-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">{g}</p>
          <ul className="space-y-0.5">
            {navItems
              .filter((n) => n.group === g)
              .map((n) => {
                const isCurrent = currentActive === n.href;
                const NavIcon = iconFor(n.href);
                return (
                  <li key={n.href}>
                    <Link
                      href={n.href}
                      prefetch
                      onClick={() => {
                        if (n.href !== pathname) setPendingHref(n.href);
                      }}
                      className={`flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-semibold transition-colors duration-150 ${
                        isCurrent
                          ? "bg-brand text-white shadow-sm"
                          : "text-slate-700 hover:bg-slate-100 hover:text-slate-900"
                      }`}
                    >
                      <NavIcon className={`h-4 w-4 shrink-0 ${isCurrent ? "text-white" : "text-slate-400"}`} aria-hidden="true" />
                      <span className="truncate">{n.label}</span>
                    </Link>
                  </li>
                );
              })}
          </ul>
        </div>
      ))}
    </nav>
  );

  return (
    <div className="min-h-screen bg-slate-50 lg:flex">
      {/* Instant top navigation progress bar */}
      {pendingHref && (
        <div
          className="fixed inset-x-0 top-0 z-[100] h-1 overflow-hidden bg-brand-light"
          role="progressbar"
          aria-label="Navigating"
        >
          <div className="h-full w-1/2 animate-pulse bg-brand" />
        </div>
      )}

      {/* Mobile / tablet sticky top bar */}
      <div className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-slate-200 bg-white/95 px-4 py-3 backdrop-blur-md lg:hidden">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Open admin menu"
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-100"
          >
            <Menu className="h-5 w-5" />
          </button>
          <span className="truncate text-sm font-bold text-slate-900">{title}</span>
        </div>
        <Link
          href="/"
          target="_blank"
          className="shrink-0 rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-brand-light hover:text-brand-deeper"
        >
          View site ↗
        </Link>
      </div>

      {/* Mobile / tablet slide-out drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true" aria-label="Admin navigation drawer">
          <div className="fixed inset-0 bg-slate-900/45 backdrop-blur-[1px]" onClick={() => setDrawerOpen(false)} />
          <aside className="relative z-10 flex h-full w-72 max-w-[85vw] flex-col bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
              <Link href="/admin" onClick={() => setDrawerOpen(false)} className="flex items-center gap-2">
                <BrandLogo logoUrl="/connect-logo.png" siteName="Connect" size="sm" />
              </Link>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close admin menu"
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {renderNav()}
            {userSummary}
          </aside>
        </div>
      )}

      {/* Desktop sticky sidebar */}
      <aside className="hidden border-r border-slate-200 bg-white lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-64 lg:shrink-0 lg:flex-col">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <Link href="/admin" className="flex items-center gap-2">
            <BrandLogo logoUrl="/connect-logo.png" siteName="Connect" size="sm" />
          </Link>
          <Link
            href="/"
            target="_blank"
            className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600 hover:bg-brand-light hover:text-brand-deeper"
          >
            View site ↗
          </Link>
        </div>
        {renderNav()}
        {userSummary}
      </aside>

      {/* Main workspace */}
      <div className="min-w-0 flex-1">
        <header className="border-b border-slate-200 bg-white px-5 py-5 sm:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="min-w-0">
              <h1 className="truncate text-2xl font-extrabold text-slate-900">{title}</h1>
              {subtitle && <p className="mt-1 text-sm text-slate-500">{subtitle}</p>}
            </div>
            {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
          </div>
        </header>
        <main className="p-5 sm:p-8">{children}</main>
      </div>
    </div>
  );
}
