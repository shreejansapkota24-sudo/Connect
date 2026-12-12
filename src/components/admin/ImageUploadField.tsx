"use client";

import { useState } from "react";

/** Single image field with direct streaming upload to /api/admin/upload?kind=image. */
export function ImageUploadField({ name, defaultValue = "", required = false, multi = false }: { name: string; defaultValue?: string; required?: boolean; multi?: boolean }) {
  const [val, setVal] = useState(defaultValue);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  async function onPick(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setBusy(true);
    setErr("");
    try {
      const urls: string[] = [];
      for (const file of files) {
        const res = await fetch(`/api/admin/upload?kind=image&name=${encodeURIComponent(file.name)}`, {
          method: "PUT",
          headers: { "x-requested-with": "connect-admin" },
          body: file,
        });
        const json = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(json.error || "Upload failed");
        urls.push(json.url);
      }
      setVal((prev) => (multi ? [prev.trim(), ...urls].filter(Boolean).join("\n") : urls[0]));
    } catch (ex) {
      setErr((ex as Error).message);
    } finally {
      setBusy(false);
      e.target.value = "";
    }
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-start gap-3">
        {multi ? (
          <textarea name={name} value={val} onChange={(e) => setVal(e.target.value)} rows={4} required={required} className="field flex-1 font-mono text-xs" placeholder="/files/images/screen1.png" />
        ) : (
          <input name={name} value={val} onChange={(e) => setVal(e.target.value)} required={required} className="field flex-1 text-sm" placeholder="/images/... or /files/images/..." />
        )}
        <label className="btn btn-outline shrink-0 cursor-pointer !px-4 !py-2.5 text-sm">
          {busy ? "Uploading…" : multi ? "Upload images" : "Upload"}
          <input type="file" accept="image/*" multiple={multi} onChange={onPick} disabled={busy} className="sr-only" />
        </label>
      </div>
      {err && <p className="text-xs font-medium text-red-600">{err}</p>}
      {!multi && val && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={val} alt="" className="h-20 w-auto rounded-xl border border-slate-200 bg-slate-50 object-contain" />
      )}
      {multi && val && (
        <div className="flex flex-wrap gap-2">
          {val
            .split("\n")
            .map((s) => s.trim())
            .filter(Boolean)
            .map((u) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={u} src={u} alt="" className="h-20 w-auto rounded-xl border border-slate-200 bg-slate-50 object-cover" />
            ))}
        </div>
      )}
    </div>
  );
}
