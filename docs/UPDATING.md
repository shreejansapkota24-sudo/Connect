# Updating Connect After Demo Launch

Everything you need to update when your real APK, company registration, PAN, tourism licence, screenshots, guides, and filmed video are ready lives in **`config/site.ts`** (or environment variables in Vercel).

---

## 1. Adding the Real Android APK (User & Guide Apps)

You have two options:

### Option A — Host in `/public/downloads/` (small APKs) or an external CDN / GitHub Release / Cloudflare R2 (recommended for 50–200 MB+ APKs)
1. Upload your APK to GitHub Releases, Cloudflare R2, S3, or place it in `public/downloads/connect-user-v1.0.0.apk`.
2. Compute its SHA-256 checksum in PowerShell:
   ```powershell
   Get-FileHash .\connect-user-v1.0.0.apk -Algorithm SHA256
   ```
3. Open **`config/site.ts`** → `apps.user` (and `apps.guide`) and fill in:
   ```ts
   apkUrl: "https://github.com/.../connect-user-v1.0.0.apk", // or "/downloads/connect-user-v1.0.0.apk"
   version: "1.0.0",
   buildNumber: "10",
   size: "48 MB",
   updatedAt: "2026-12-20",
   minAndroid: "Android 8.0+",
   sha256: "YOUR_64_CHAR_SHA256_HASH",
   ```
4. Commit and push to GitHub. Every **"APK coming soon · Notify me"** button across the website automatically switches into a live **"Download APK (Beta)"** button, and `/download` displays the exact version, size, last-updated date, SHA-256 checksum, QR code, and Android install guide.

### Going live on Google Play & Apple App Store (Phase 2)
- Fill `playStoreUrl` and `appStoreUrl` in `config/site.ts` (or in `/admin/manage/apps` if using the PostgreSQL CMS), and switch distribution mode to `LIVE` in `/admin/builds`.

---

## 2. Filling PAN, Company Registration, Tourism Licence & Uploading Certificates

1. Place your certificate PDFs or PNG/JPG scans in **`public/documents/`** (e.g. `public/documents/pan.pdf`, `public/documents/company-registration.pdf`, `public/documents/tourism-licence.pdf`).
2. Open **`config/site.ts`**:
   - Under `legal`: fill `panNumber`, `companyRegistration`, `tourismLicence`, `email`, `supportEmail`, `phone`, `whatsappUrl` (e.g. `"https://wa.me/97798XXXXXXXX"`), and `socials`.
   - Under `documents`: set each document's `fileUrl: "/documents/..."` and `status: "verified"`.
3. The **"Verification in progress"** badges on `/safety`, `/about`, `/contact`, and the footer will automatically turn into your live verified credentials and clickable certificates.

---

## 3. Replacing Mock Guides, Testimonials & App Screenshots

- **Guides directory & profiles**: Edit **`data/guides.ts`** (or wire it to your live Connect backend API) and remove the "Preview data" banner in `src/components/GuideDirectory.tsx` and `src/app/[locale]/guides/[slug]/page.tsx`.
- **Testimonials**: Replace the beta sample quotes in **`src/lib/public-data.ts`** (or add real active testimonials in `/admin/manage/testimonials`) and remove the `"Sample feedback (beta)"` badge in `src/components/home.tsx`.
- **App screenshots**: Overwrite the 3 placeholder PNGs in **`public/screenshots/`**:
  - `public/screenshots/user-home.png`
  - `public/screenshots/user-chat.png`
  - `public/screenshots/guide-dashboard.png`

---

## 4. Replacing the "Introducing Connect" Explainer Video

Open **`config/site.ts` → `video`**:
- **Self-hosted MP4/WebM**: Replace the files in `public/video/` (or set `src`, `mobileSrc`, `webm`, `poster`, `captionsEn`, `captionsNe` to CDN URLs) and change `comingSoon: false`.
- **YouTube**: Paste your YouTube link into `youtubeUrl: "https://www.youtube.com/watch?v=..."` and set `comingSoon: false`. Both the homepage and `/how-it-works` will switch automatically.

---

## 5. Switching Real Homepage Stats On

In **`config/site.ts` → `stats`**:
```ts
stats: {
  showStats: true,
  verifiedGuides: 120,
  destinationsCovered: 12,
  tripsBooked: 450,
  ...
}
```
Set `isDemo: false` at the top of `config/site.ts` once your real launch data is live.

---

## 6. Deploying Changes

After editing `config/site.ts` or replacing assets:
```bash
git add .
git commit -m "Update launch config and assets"
git push
```
Vercel automatically rebuilds and publishes the update in ~1 minute.
