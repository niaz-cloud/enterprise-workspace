# syntax=docker/dockerfile:1

# Multi-stage production build for the Next.js 16 App Router app.
#
# Base image is Debian slim rather than Alpine: bcrypt and sharp both ship
# musl-compatible prebuilt binaries so Alpine would technically work, but
# Debian avoids musl-specific edge cases (glibc-only transitive natives we
# haven't fully audited, timezone/DNS quirks) for this app's size.
#
# Prisma uses the driver-adapter generator (`@prisma/adapter-pg`, provider
# "prisma-client"), so there is no Rust query-engine binary to worry about —
# `prisma generate` only emits plain TypeScript into src/generated/prisma,
# and Next's build bundles it like any other first-party module.

ARG NODE_VERSION=22-bookworm-slim

# ---------------------------------------------------------------------------
# deps: install once, reused by the build stage. Full install (incl. dev
# deps) — prisma (CLI) and typescript are dev-only but required to build.
# ---------------------------------------------------------------------------
FROM node:${NODE_VERSION} AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

# ---------------------------------------------------------------------------
# builder: generate the Prisma client and produce the standalone Next build.
# ---------------------------------------------------------------------------
FROM node:${NODE_VERSION} AS builder
WORKDIR /app

# A handful of marketing pages (blog/case-studies/industries) use
# generateStaticParams to pre-render known slugs at build time, so `next
# build` needs a REACHABLE Postgres with the schema migrated (rows are
# optional — an empty, freshly-migrated database is fine, pages with no
# matching params simply render on-demand via ISR at runtime instead). This
# is a real, inherent requirement of this app's rendering strategy, not a
# Docker workaround — the same is true building on Vercel/any platform.
# Point it at whatever's reachable during the build:
#   docker build --network=host \
#     --build-arg DATABASE_URL=postgresql://postgres:postgres@localhost:5434/nexoratech .
# (matches the existing dev docker-compose.yml's postgres on host port 5434)
# In CI this is a short-lived `services: postgres` container instead (see
# .github/workflows/ci.yml) — never a production database, and nothing from
# this connection is retained in the image. No other secret is ever passed
# as a build arg.
ARG DATABASE_URL="postgresql://build:build@localhost:5432/build"

COPY --from=deps /app/node_modules ./node_modules
COPY . .
# Local dev artifacts must never leak into the image even if present in the
# build context (belt-and-suspenders alongside .dockerignore).
RUN rm -rf uploads .next
RUN npx prisma generate
# NEXT_PHASE=phase-production-build makes src/lib/env.ts skip the strict
# production checks during this step — real secrets aren't available at
# build time and must never be baked into a layer. AUTH_SECRET/NEXTAUTH_URL
# below only satisfy the *shape* Zod expects so page-data collection can
# import server modules; only DATABASE_URL is ever a real connection.
ENV NEXT_TELEMETRY_DISABLED=1
ENV DATABASE_URL=${DATABASE_URL}
RUN NEXT_PHASE=phase-production-build \
    AUTH_SECRET="build-time-placeholder-not-a-real-secret-value" \
    NEXTAUTH_URL="http://localhost:3000" \
    npm run build

# ---------------------------------------------------------------------------
# runner: minimal runtime image. Only the standalone server, static assets,
# and public/ are copied in — no source, no devDependencies, no build tools.
# ---------------------------------------------------------------------------
FROM node:${NODE_VERSION} AS runner
WORKDIR /app

ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0

RUN addgroup --system --gid 1001 nodejs \
  && adduser --system --uid 1001 --ingroup nodejs nextjs

# Standalone output does not include public/ or .next/static — copy them in
# explicitly per Next's self-hosting docs.
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
COPY --from=builder --chown=nextjs:nodejs /app/public ./public

USER nextjs
EXPOSE 3000

# No curl/wget in this minimal image — a tiny inline Node fetch keeps the
# healthcheck dependency-free. /api/health never touches the database, so
# this only proves the process itself is alive (see /api/ready for readiness).
HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:'+(process.env.PORT||3000)+'/api/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

CMD ["node", "server.js"]

# ---------------------------------------------------------------------------
# migrator: one-shot `prisma migrate deploy` image for compose.production.yml's
# `migrate` service. The `runner` stage above deliberately excludes the prisma
# CLI (devDependency, not needed to serve requests) to keep the app image
# minimal — this stage instead reuses `builder`'s already-complete
# node_modules wholesale (guaranteed to have every transitive dependency the
# CLI needs, no manual cherry-picking) rather than trying to hand-copy just
# the prisma package across. It's published as a separate image tag
# (":TAG-migrator") precisely so the runtime `app` image stays small — see
# .github/workflows/publish.yml.
# ---------------------------------------------------------------------------
FROM node:${NODE_VERSION} AS migrator
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1
# The `prisma migrate deploy` schema-engine binary (unlike the query engine,
# which the driver adapter replaces) needs libssl to detect and load
# correctly — node:*-slim doesn't include it, and without this Prisma
# silently falls back to guessing an OpenSSL version rather than failing.
RUN apt-get update -y \
  && apt-get install -y --no-install-recommends openssl ca-certificates \
  && rm -rf /var/lib/apt/lists/*
RUN addgroup --system --gid 1001 nodejs \
  && adduser --system --uid 1001 --ingroup nodejs nextjs
COPY --from=builder --chown=nextjs:nodejs /app/node_modules ./node_modules
COPY --from=builder --chown=nextjs:nodejs /app/prisma ./prisma
COPY --from=builder --chown=nextjs:nodejs /app/prisma.config.ts ./prisma.config.ts
COPY --from=builder --chown=nextjs:nodejs /app/package.json ./package.json
COPY --from=builder --chown=nextjs:nodejs /app/src/generated ./src/generated
USER nextjs
CMD ["npx", "prisma", "migrate", "deploy"]
