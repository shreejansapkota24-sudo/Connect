# Connect Website & Built-in CMS

Marketing, app-download, beta-testing and store-compliance website for **Connect** (Nepal tourism marketplace connecting tourists with verified local guides).

Built with **Next.js 15 (App Router)**, **TypeScript**, **Tailwind CSS**, and **PostgreSQL + Prisma**.

## What is included

- **Public pages (English + नेपाली)** with language switcher and remembered choice:
  - Home (`/`) with 13 reusable, admin-orderable sections
  - Download (`/download`) with device auto-detection, QR codes, screenshots, OS & language info
  - Beta Testing (`/beta`) with latest builds, SHA-256 checksums, Android/iOS install guides, optional invite-code gate, changelog, archive, iOS invite request & bug-report form (with screenshot upload)
  - For Tourists (`/tourists`), Become a Guide (`/guides` + pre-registration form), How It Works (`/how-it-works`), Safety & Trust (`/safety`), Destinations (`/destinations`), Sponsors & Advertise (`/advertise`), About Us (`/about`), Blog (`/blog`, `/blog/[slug]`), Help Centre (`/help` with live search & suggestions), Contact (`/contact`)
  - Store-compliance legal pages: Terms (`/terms`), Privacy Policy (`/privacy`), Delete My Account (`/delete-account` with request form)
  - Smart short links: `/get` (User app auto-detect), `/get/guide` (Guide app auto-detect), `/android`, `/ios`
  - SEO: `sitemap.xml`, `robots.txt`, canonical + `hreflang` (`en`/`ne`), Open Graph/Twitter cards, Schema.org (`Organization`, `WebSite`, `MobileApplication`, `FAQPage`, `BlogPosting`)
- **Built-in Website CMS (`/admin`)** (separate from Connect Admin app panel):
  - **Builds & distribution** (`/admin/builds`): upload APKs (200 MB+, streamed directly to disk with automatic SHA-256) or paste external links, download counter, mandatory/optional flag, publish/unpublish, set as latest, and one-click **TEST ↔ LIVE** mode switch
  - **Apps & store URLs** (`/admin/manage/apps`): enter Google Play, App Store and TestFlight URLs, icons, screenshots
  - **Page copy (EN / NE)** (`/admin/content`) and **Home section order** (`/admin/home`)
  - **Destinations, Sponsors & Ads, FAQ categories & questions, Blog posts, Testimonials, Legal pages, 301/302 Redirects**
  - **Forms & Leads** (`/admin/leads`): filter, search, mark handled, view attached screenshots, export CSV
  - **Settings** (`/admin/settings`): brand orange hex, logo, contact/support details, homepage numbers, social links, GA / Meta Pixel (loaded only after cookie consent)
  - **Users & Roles** (`ADMIN`, `EDITOR`, `RELEASE_MANAGER`), optional **2FA (TOTP)** (`/admin/account`), and **Activity log** (`/admin/activity`)

## Quick start (local development)

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment**
   Copy `.env.example` to `.env` and fill in `DATABASE_URL` and a strong `AUTH_SECRET`:
   ```bash
   cp .env.example .env
   node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
   ```

3. **Start PostgreSQL** (via Docker or a local Postgres instance)
   ```bash
   docker compose up -d
   ```

4. **Push schema & seed initial data**
   ```bash
   npm run db:push
   npm run db:seed
   ```
   Default admin credentials come from `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` in `.env` (`admin@connect.example` / `ChangeMe!2026`). Change the password immediately after signing in at `/admin/account`.

5. **Run the dev server**
   ```bash
   npm run dev
   ```
   Open http://localhost:3000 (website) and http://localhost:3000/admin (CMS).

## Production deployment notes

- **Build & start**: `npm run build` then `npm start` (or run behind Nginx / Caddy / Cloudflare Tunnel with HTTPS).
- **Persistent storage for APKs & CMS images**: Mount a persistent volume at `UPLOAD_DIR` (default `./storage/uploads`) so uploaded builds and images survive redeploys.
- **Large APK uploads (200 MB+)**: Uploads stream directly to disk via `PUT /api/admin/upload` without buffering in RAM. If you put Nginx in front of Next.js, set `client_max_body_size 512M;` and `proxy_request_buffering off;`.
- **CDN**: Cache `/files/*`, `/images/*` and `/dl/*` (supports HTTP Range requests for resumable APK downloads).
- **Email**: Set `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` and `TEAM_NOTIFY_EMAIL` so form submissions email both your team and the sender.
- **Backups**: Schedule daily `pg_dump` backups of PostgreSQL plus a sync of `UPLOAD_DIR`.

## Admin guide

### Publish a new Android APK in under 5 minutes
1. Sign in at `/admin` (Admin or Release Manager).
2. Open **Builds & distribution**.
3. Under **Publish a new build**, pick the app (`Connect User` or `Connect Guide`), platform (`Android`), enter version & build number.
4. Upload the `.apk` file (progress bar + SHA-256 checksum appear automatically), enter release notes, leave **Publish immediately** and **Set as latest** checked, and click **Save build**.
5. The Download page, Hero buttons, QR codes and `/beta` update immediately.

### Switch from Beta (Test) to Store (Live) mode
1. Open **Apps & store URLs** (`/admin/manage/apps`) and enter the official **Google Play URL** and **App Store URL** for both Connect User and Connect Guide.
2. Open **Builds & distribution** (`/admin/builds`), change **Mode** from `TEST` to `LIVE`, optionally uncheck **Keep /beta page visible**, and click **Save distribution settings**.
3. Every download button in the hero, download page, guides page, footer and final CTA automatically switches to official Google Play and App Store badges, and `/get`, `/android`, `/ios` route straight to the stores.
