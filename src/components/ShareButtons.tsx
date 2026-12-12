"use client";

import { useState } from "react";

export function ShareButtons({ url, title, label, copyLabel, copiedLabel }: { url: string; title: string; label: string; copyLabel: string; copiedLabel: string }) {
  const [copied, setCopied] = useState(false);
  const enc = encodeURIComponent;
  const cls = "inline-flex items-center rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-brand hover:text-brand-deeper";
  async function copy() {
    try {
      if (navigator.share) {
        await navigator.share({ title, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  }
  return (
    <div className="flex flex-wrap items-center gap-2" aria-label={label}>
      <span className="mr-1 text-sm font-semibold text-slate-500">{label}</span>
      <a className={cls} target="_blank" rel="noopener noreferrer" href={`https://www.facebook.com/sharer/sharer.php?u=${enc(url)}`}>Facebook</a>
      <a className={cls} target="_blank" rel="noopener noreferrer" href={`https://twitter.com/intent/tweet?url=${enc(url)}&text=${enc(title)}`}>X</a>
      <a className={cls} target="_blank" rel="noopener noreferrer" href={`https://wa.me/?text=${enc(title + " " + url)}`}>WhatsApp</a>
      <button type="button" onClick={copy} className={cls}>
        {copied ? copiedLabel : copyLabel}
      </button>
    </div>
  );
}
