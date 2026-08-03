# Midvoy Platform

Midvoy is a production-oriented Next.js application containing the approved public Figma website, an authenticated administration workspace, and a client portal. The public design is implemented under `src/app/(landing)` and its editable content is managed through the CMS, blog, leads, media, and settings modules.

## Capabilities

- Approved responsive public pages: home, features, pricing, contact, blog, product features, and landing-page-2
- CMS-managed page sections, navigation, footer, calls to action, SEO, logos, images, social links, and contact content
- Blog publishing with authors, taxonomy, media, revisions, RSS, sitemap, SEO metadata, JSON-LD, and view tracking
- Lead capture for contact and newsletter forms
- Media upload, preview, replace, delete, folder, tag, and usage management with Cloudinary or local storage
- Authenticated admin modules for CMS, blog, media, CRM, recruitment, projects, analytics, notifications, and settings
- Permission-based access control, audit activity, login throttling, and a read-only client portal

## Stack

- Next.js 16 App Router and React 19
- TypeScript, Tailwind CSS 4, Base UI, and React Hook Form
- Prisma 7 and PostgreSQL
- Auth.js v5
- Resend/React Email and Cloudinary

## Setup

Prerequisites: Node.js 20 or newer, npm, and PostgreSQL.

```bash
npm install
cp .env.example .env
npx prisma generate
npx prisma migrate deploy
npx tsx prisma/seed.ts
npx tsx prisma/seed-cms.ts
npx tsx prisma/seed-landing.ts
npx tsx prisma/seed-blog.ts
npm run dev
```

The public site is available at `http://localhost:3000`, the admin sign-in at `/admin/login`, and the client portal at `/portal`.

## Environment

Required variables are documented in `.env.example`. The core values are `DATABASE_URL`, `AUTH_SECRET`, `NEXTAUTH_URL`, and the `ADMIN_SEED_*` credentials. Email and Cloudinary variables are optional; media falls back to local `public/uploads` storage when Cloudinary is not configured.

Never commit `.env` or production secrets.

## Validation

```bash
npm run lint
npx tsc --noEmit
npm run build
```

## Structure

```text
src/app/(landing)             approved public Figma implementation
src/app/admin/(dashboard)     authenticated administration modules
src/app/portal                isolated client portal
src/app/api                   route handlers
src/features                  feature-layer services, repositories, actions, and UI
src/components                current public and shared components
prisma                        schema, migrations, and safe seed scripts
public/brand                  public website imagery and icons
```
