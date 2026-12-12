import { redirect } from "next/navigation";
import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { BrandLogo } from "@/components/BrandLogo";
import { LoginForm } from "./LoginForm";

export const dynamic = "force-dynamic";

export default async function AdminLoginPage() {
  const user = await getCurrentUser();
  if (user) redirect("/admin");

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-12">
      <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 shadow-card">
        <div className="mb-6 flex items-center justify-between">
          <BrandLogo logoUrl="/connect-logo.png" siteName="Connect" size="sm" />
          <span className="rounded-full bg-brand-light px-3 py-1 text-xs font-bold text-brand-deeper">Website CMS</span>
        </div>
        <h1 className="text-2xl font-extrabold">Sign in</h1>
        <p className="mt-1 text-sm text-slate-500">Manage Connect website content, beta builds and store links.</p>
        <div className="mt-6">
          <LoginForm />
        </div>
        <p className="mt-6 text-center text-xs text-slate-400">
          <Link href="/" className="hover:text-brand">
            ← Back to public website
          </Link>
        </p>
      </div>
    </div>
  );
}
