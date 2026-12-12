"use client";

import { useState } from "react";

type AppOption = { id: string; nameEn: string; slug: string };

/**
 * Form to add a new beta build. Uses XMLHttpRequest to stream APKs (200 MB+) to
 * PUT /api/admin/upload?kind=build with a real upload progress bar and returns
 * the server-computed SHA-256 checksum and file size.
 */
export function BuildUploadForm({ apps, action }: { apps: AppOption[]; action: (fd: FormData) => Promise<void> }) {
  const [progress, setProgress] = useState<number | null>(null);
  const [uploadErr, setUploadErr] = useState("");
  const [uploaded, setUploaded] = useState<{ filePath: string; fileName: string; sizeBytes: number; sha256: string } | null>(null);

  function uploadFile(file: File) {
    setUploadErr("");
    setProgress(0);
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", `/api/admin/upload?kind=build&name=${encodeURIComponent(file.name)}`);
    xhr.setRequestHeader("x-requested-with", "connect-admin");
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) setProgress(Math.round((e.loaded / e.total) * 100));
    };
    xhr.onload = () => {
      setProgress(null);
      try {
        const json = JSON.parse(xhr.responseText);
        if (xhr.status >= 200 && xhr.status < 300) {
          setUploaded(json);
        } else {
          setUploadErr(json.error || `Upload failed (${xhr.status})`);
        }
      } catch {
        setUploadErr(`Upload failed (${xhr.status})`);
      }
    };
    xhr.onerror = () => {
      setProgress(null);
      setUploadErr("Network error while uploading.");
    };
    xhr.send(file);
  }

  return (
    <form action={action} className="grid gap-4 sm:grid-cols-2">
      <div>
        <label htmlFor="b-app" className="label">
          App *
        </label>
        <select id="b-app" name="appId" required className="field">
          {apps.map((a) => (
            <option key={a.id} value={a.id}>
              {a.nameEn}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="b-platform" className="label">
          Platform *
        </label>
        <select id="b-platform" name="platform" required className="field">
          <option value="ANDROID">Android (APK)</option>
          <option value="IOS">iOS (TestFlight / external)</option>
        </select>
      </div>
      <div>
        <label htmlFor="b-ver" className="label">
          Version *
        </label>
        <input id="b-ver" name="version" required placeholder="e.g. 0.9.4" className="field" />
      </div>
      <div>
        <label htmlFor="b-num" className="label">
          Build number *
        </label>
        <input id="b-num" name="buildNumber" required placeholder="e.g. 42" className="field" />
      </div>

      {/* File uploader */}
      <div className="sm:col-span-2 rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-4">
        <p className="text-sm font-bold text-slate-800">Option A: Upload APK / IPA directly (up to 500 MB)</p>
        <p className="mt-0.5 text-xs text-slate-500">Streamed straight to storage; SHA-256 checksum is calculated automatically.</p>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <input
            type="file"
            accept=".apk,.ipa,.aab"
            disabled={progress !== null}
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) uploadFile(f);
            }}
            className="text-sm file:mr-3 file:rounded-full file:border-0 file:bg-brand-light file:px-4 file:py-2 file:font-semibold file:text-brand-deeper"
          />
          {uploaded && (
            <button type="button" onClick={() => setUploaded(null)} className="text-xs font-semibold text-red-600 hover:underline">
              Remove file
            </button>
          )}
        </div>
        {progress !== null && (
          <div className="mt-3">
            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
              <div className="h-full bg-brand transition-all" style={{ width: `${progress}%` }} />
            </div>
            <p className="mt-1 text-xs font-semibold text-slate-600">Uploading… {progress}%</p>
          </div>
        )}
        {uploadErr && <p className="mt-2 text-xs font-semibold text-red-600">{uploadErr}</p>}
        {uploaded && (
          <div className="mt-3 rounded-xl bg-emerald-50 p-3 text-xs text-emerald-900">
            <p className="font-bold">
              Uploaded: {uploaded.fileName} ({(uploaded.sizeBytes / 1048576).toFixed(1)} MB)
            </p>
            <p className="mt-1 break-all font-mono text-[11px]">SHA-256: {uploaded.sha256}</p>
          </div>
        )}
        <input type="hidden" name="filePath" value={uploaded?.filePath || ""} />
        <input type="hidden" name="fileName" value={uploaded?.fileName || ""} />
        <input type="hidden" name="sizeBytes" value={uploaded?.sizeBytes || 0} />
        <input type="hidden" name="sha256" value={uploaded?.sha256 || ""} />
      </div>

      <div className="sm:col-span-2">
        <label htmlFor="b-ext" className="label">
          Option B: External download / TestFlight / EAS link (optional if file uploaded)
        </label>
        <input id="b-ext" name="externalUrl" type="url" placeholder="https://testflight.apple.com/join/... or https://cdn.../app.apk" className="field" />
      </div>

      <div>
        <label htmlFor="b-notes-en" className="label">
          Release notes (English)
        </label>
        <textarea id="b-notes-en" name="notesEn" rows={3} placeholder="- Fixed login crash&#10;- Added Nepali translations" className="field" />
      </div>
      <div>
        <label htmlFor="b-notes-ne" className="label">
          Release notes (नेपाली)
        </label>
        <textarea id="b-notes-ne" name="notesNe" rows={3} className="field" />
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="b-known" className="label">
          Known issues (optional)
        </label>
        <textarea id="b-known" name="knownIssues" rows={2} className="field" />
      </div>

      <div className="sm:col-span-2 flex flex-wrap gap-6 pt-1 text-sm">
        <label className="flex items-center gap-2 font-semibold">
          <input type="checkbox" name="published" defaultChecked className="h-4 w-4 accent-[rgb(var(--brand))]" />
          Publish immediately
        </label>
        <label className="flex items-center gap-2 font-semibold">
          <input type="checkbox" name="isLatest" defaultChecked className="h-4 w-4 accent-[rgb(var(--brand))]" />
          Set as latest for this app & platform
        </label>
        <label className="flex items-center gap-2 font-semibold">
          <input type="checkbox" name="mandatory" className="h-4 w-4 accent-[rgb(var(--brand))]" />
          Mandatory update
        </label>
      </div>

      <div className="sm:col-span-2">
        <button type="submit" disabled={progress !== null} className="btn btn-primary">
          Save build
        </button>
      </div>
    </form>
  );
}
