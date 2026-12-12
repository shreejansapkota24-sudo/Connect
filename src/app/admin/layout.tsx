import type { Metadata } from "next";
import "@fontsource-variable/inter";
import "../globals.css";

export const metadata: Metadata = {
  title: { default: "Connect Admin", template: "%s | Connect Admin" },
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <style>{`:root{--brand:242 84 0;--brand-dark:203 71 0;--brand-deeper:145 50 0;--brand-light:253 224 209;--brand-soft:254 243 237}`}</style>
      </head>
      <body className="min-h-screen bg-slate-50 text-slate-900">{children}</body>
    </html>
  );
}
