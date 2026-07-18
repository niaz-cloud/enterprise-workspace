# Enterprise Workspace

A full-stack **enterprise business management platform** — a single workspace that unifies sales, recruitment, content, media, project delivery, and client collaboration. Built as a modern, type-safe monolith on the Next.js App Router, it ships ten integrated modules behind one authentication and role-based access-control system.

> Delivered across ten phases (Phase 1 → Phase 10), each module extends a consistent layered architecture without duplicating logic.

---

## Overview

Enterprise Workspace is a production-oriented internal platform for a software/services company. Staff manage the entire business lifecycle — from a marketing lead, through hiring, content, and media, into project delivery — while clients get a secure, read-only portal to track their own projects. Every action is permission-gated, audit-logged to a shared activity timeline, and surfaced through a real-time notification center and executive analytics.

---

## Features

- **Authentication** — Credentials auth (Auth.js v5, JWT sessions), edge-protected admin routes, secure sign-in/out.
- **RBAC** — Fine-grained, permission-based access control across 11 roles (Super Admin, Marketing, HR, Content Editor, Project Manager, Team Lead, Developer, QA, Designer, Business Analyst, Client). Every screen and action respects permissions.
- **CRM** — Lead capture, pipeline/status workflow, assignment, notes, search, filters, and analytics.
- **ATS** — Jobs, applications, interview scheduling, candidate status workflow, and resume handling.
- **CMS** — Component-driven pages built from reorderable content sections, with per-page SEO.
- **Knowledge Center (Blog)** — Block-based articles, categories, tags, search, related posts, RSS feed, XML sitemap, and JSON-LD SEO.
- **Media Library** — Central asset management with folders, tags, upload/replace, usage tracking, in-use delete protection, and `next/image` optimization (Cloudinary or local storage).
- **Notification & Activity Center** — Cross-module notifications with per-user preferences, a bell + unread badge, and a unified activity timeline.
- **Analytics & BI** — Executive dashboard plus per-module analytics (charts via Recharts), date-range filtering, and CSV report export.
- **Settings & Configuration** — Central platform config: company, branding, SEO, email, security, localization, integrations, offices, and system controls (incl. maintenance mode).
- **Project Management** — Clients, projects, teams, tasks, a drag-and-drop **Kanban board**, sprints, milestones/timeline, and time tracking.
- **Client Portal** — A separate, RBAC-isolated area where clients view their own projects, progress, milestones, and delivery team — with no access to internal admin functionality.

---

## Tech Stack

- **Next.js 16** (App Router, React Server Components, Turbopack)
- **TypeScript** (strict)
- **Prisma 7** ORM
- **PostgreSQL**
- **Tailwind CSS 4** (+ Base UI primitives)
- **Auth.js v5** (NextAuth)
- **Zod** validation · **React Hook Form**
- **Recharts** (data visualization) · **Resend** + React Email (transactional email) · **Cloudinary** (media)
- **Docker** (local PostgreSQL via Docker Compose)

---

## Architecture

The platform follows a strict, one-directional layered architecture. Repositories are the only place that touch Prisma; services hold business logic; validation lives in Zod.

```
Routes / API / Server Actions
            ↓
        Services          (business logic)
            ↓
      Repositories        (all Prisma access)
            ↓
          Prisma
            ↓
        PostgreSQL
```

Code is organized by **feature slice** under `src/features/<module>/` (each with `repository/`, `services/`, `validation/`, `actions/`, `components/`, `types/`, `lib/`). Routing lives in `src/app/` (admin under `(dashboard)`, the public site under `(marketing)`, and the client portal under `/portal`).

---

## Installation

**Prerequisites:** Node.js ≥ 20, Docker (for PostgreSQL), npm.

```bash
# 1. Install dependencies
npm install

# 2. Configure environment (see below)
cp .env.example .env
#   then fill in the values in .env

# 3. Start PostgreSQL
docker compose up -d

# 4. Generate the Prisma client and apply migrations
npx prisma generate
npx prisma migrate deploy

# 5. Seed the initial Super Admin (uses ADMIN_SEED_* from .env)
npx tsx prisma/seed.ts
```

---

## Environment Variables

Copy `.env.example` to `.env` and provide values. Required:

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string |
| `AUTH_SECRET` | Auth.js session secret (`node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"`) |
| `NEXTAUTH_URL` | App base URL (e.g. `http://localhost:3000`) |
| `ADMIN_SEED_NAME` / `ADMIN_SEED_EMAIL` / `ADMIN_SEED_PASSWORD` | Initial Super Admin (used once by the seed) |

Optional (features degrade gracefully if unset):

| Variable | Purpose |
|---|---|
| `RESEND_API_KEY`, `EMAIL_FROM`, `LEADS_NOTIFY_EMAIL` | Transactional email (Resend) |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Media CDN (falls back to local `uploads/` storage) |

> **Never commit `.env`.** Secrets stay in the environment; `.env*` is gitignored.

---

## Development

```bash
npm run dev
# → http://localhost:3000
#   Admin:  http://localhost:3000/admin/login
#   Portal: http://localhost:3000/portal
```

## Build

```bash
npm run build     # production build
npm run start     # serve the production build
npm run lint      # ESLint
npx tsc --noEmit  # type-check
```

---

## Project Structure

```
src/
├── app/                    # App Router — routing & entry points only
│   ├── (marketing)/        # public website
│   ├── admin/(dashboard)/  # authenticated admin modules
│   ├── portal/             # RBAC-isolated client portal
│   └── api/                # route handlers
├── features/<module>/      # feature slices (repository → service → actions → components)
├── components/             # shared UI (ui/, layout/, admin/, sections/)
└── lib/                    # cross-cutting utilities (db, auth, permissions, email …)
prisma/                     # schema + migrations + seed
```

---

## License

MIT
