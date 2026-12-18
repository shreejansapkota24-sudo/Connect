"use client";

import { useEffect, useRef, useState } from "react";

export type FormField = {
  name: string;
  label: string;
  kind?: "text" | "email" | "tel" | "textarea" | "select" | "file" | "checkbox";
  required?: boolean;
  options?: { value: string; label: string }[];
  placeholder?: string;
  autoComplete?: string;
  half?: boolean;
};

type Msgs = { submit: string; sending: string; success: string; error: string; ratelimit: string; required: string };

/**
 * Generic form → POST /api/forms/<type>.
 * Spam protection: invisible honeypot field + minimum-fill-time token + server-side rate limiting.
 */
export function LeadForm({ type, fields, msgs, compact = false, onDark = false }: { type: string; fields: FormField[]; msgs: Msgs; compact?: boolean; onDark?: boolean }) {
  const [state, setState] = useState<"idle" | "sending" | "ok" | "error" | "ratelimit">("idle");
  const [bad, setBad] = useState<string[]>([]);
  const started = useRef(0);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    started.current = Date.now();
  }, []);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setState("sending");
    setBad([]);
    const fd = new FormData(e.currentTarget);
    fd.set("_t", String(started.current));
    try {
      const res = await fetch(`/api/forms/${type}`, { method: "POST", body: fd });
      const json = await res.json().catch(() => ({}));
      if (res.ok && json.ok) {
        setState("ok");
        formRef.current?.reset();
        return;
      }
      if (res.status === 429) return setState("ratelimit");
      if (json.fields) setBad(json.fields);
      setState("error");
    } catch {
      setState("error");
    }
  }

  if (state === "ok") {
    return (
      <div role="status" className={`rounded-3xl p-6 text-lg font-medium ${onDark ? "bg-white/15 text-white" : "bg-green-50 text-green-800"}`}>
        ✓ {msgs.success}
      </div>
    );
  }

  const inputCls = (name: string) => `field ${bad.includes(name) ? "!border-red-500 !ring-4 !ring-red-100" : ""}`;

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate={false} className={compact ? "flex flex-col gap-3 sm:flex-row" : "grid gap-4 sm:grid-cols-2"}>
      {/* honeypot – real users never see or fill this */}
      <div aria-hidden="true" style={{ position: "absolute", left: "-9999px", width: 1, height: 1, overflow: "hidden" }}>
        <label>
          Website
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      {fields.map((f) => {
        const id = `${type}-${f.name}`;
        const wide = !f.half && !compact;
        const labelCls = `label ${onDark ? "!text-white" : ""}`;
        return (
          <div key={f.name} className={`${wide || f.kind === "textarea" || f.kind === "checkbox" ? "sm:col-span-2" : ""} ${compact ? "flex-1" : ""}`}>
            {f.kind === "checkbox" ? (
              <label className="flex items-start gap-3 text-sm text-slate-700">
                <input type="checkbox" name={f.name} required={f.required} className="mt-1 h-5 w-5 rounded border-slate-300 accent-[rgb(var(--brand))]" />
                <span>{f.label}</span>
              </label>
            ) : (
              <>
                {!compact && (
                  <label htmlFor={id} className={labelCls}>
                    {f.label}
                    {f.required && <span className="text-red-600"> *</span>}
                  </label>
                )}
                {f.kind === "textarea" ? (
                  <textarea id={id} name={f.name} required={f.required} rows={5} maxLength={4000} className={inputCls(f.name)} placeholder={f.placeholder} />
                ) : f.kind === "select" ? (
                  <select id={id} name={f.name} required={f.required} className={inputCls(f.name)} defaultValue="">
                    <option value="" disabled>
                      Select...
                    </option>
                    {f.options?.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                ) : f.kind === "file" ? (
                  <input id={id} name={f.name} type="file" accept="image/png,image/jpeg,image/webp,image/gif" className={`${inputCls(f.name)} file:mr-4 file:rounded-full file:border-0 file:bg-brand-light file:px-4 file:py-1.5 file:font-semibold file:text-brand-deeper`} />
                ) : (
                  <input id={id} name={f.name} type={f.kind ?? "text"} required={f.required} autoComplete={f.autoComplete} placeholder={compact ? f.label : f.placeholder} aria-label={f.label} maxLength={200} className={inputCls(f.name)} />
                )}
              </>
            )}
          </div>
        );
      })}

      <div className={compact ? "" : "sm:col-span-2"}>
        <button type="submit" disabled={state === "sending"} className={`btn ${onDark ? "btn-white" : "btn-primary"} ${compact ? "w-full sm:w-auto" : ""}`}>
          {state === "sending" ? msgs.sending : msgs.submit}
        </button>
        {(state === "error" || state === "ratelimit") && (
          <p role="alert" className={`mt-3 text-sm font-medium ${onDark ? "text-white" : "text-red-600"}`}>
            {state === "ratelimit" ? msgs.ratelimit : msgs.error}
          </p>
        )}
      </div>
    </form>
  );
}
