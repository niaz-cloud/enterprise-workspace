# syntax=docker/dockerfile:1.7

###############################################################################
# Production image for the Next.js application.
#
# This repository is ONE Next.js app that serves the public site, the admin
# dashboard, and the API from a single router (src/app/(landing), src/app/admin,
# src/app/api). It therefore builds to ONE image and runs as ONE service — see
# DEPLOYMENT.md for why splitting it into frontend/admin/api containers is not
# possible here.
###############################################################################

ARG NODE_VERSION=22.15.0

# Debian (glibc), NOT Alpine (musl), and that is deliberate.
#
# package-lock.json records sharp's glibc variants (@img/sharp-linux-x64) but
# not the musl/wasm path, so on Alpine `npm ci` aborts with
# "Missing: @emnapi/runtime from lock file". Regenerating the lockfile on a
# Windows host does not add them. Debian sidesteps the whole problem and also
# avoids Prisma's musl OpenSSL quirks, for ~30 MB more base image.

###############################################################################
# 1. deps — install production+dev dependencies against the lockfile only, so
#    this layer is reused whenever package.json/package-lock.json are unchanged.
###############################################################################
FROM node:${NODE_VERSION}-slim AS deps
WORKDIR /app

# Prisma's query engine links against OpenSSL, which slim omits.
RUN apt-get update \
 && apt-get install -y --no-install-recommends openssl ca-certificates \
 && rm -rf /var/lib/apt/lists/*

COPY package.json package-lock.json ./
RUN --mount=type=cache,target=/root/.npm \
    npm ci

###############################################################################
# 2. builder — generate the Prisma client and compile the Next.js app.
###############################################################################
FROM node:${NODE_VERSION}-slim AS builder
WORKDIR /app

RUN apt-get update \
 && apt-get install -y --no-install-recommends openssl ca-certificates \
 && rm -rf /var/lib/apt/lists/*

COPY --from=deps /app/node_modules ./node_modules
COPY . .

# `src/lib/env.ts` validates these at import time and Next imports it while
# collecting page data, so the build fails without them. They are PLACEHOLDERS:
# nothing here is baked into the image, because every value the app reads is a
# server-side runtime lookup. Real secrets are injected by docker-compose at
# container start.
#
# The database is deliberately NOT reachable during the build. Every page that
# reads CMS data degrades to the approved Figma defaults when the query fails,
# so the build stays hermetic and needs no live Postgres.
ENV DATABASE_URL="postgresql://build:build@127.0.0.1:5432/build?schema=public" \
    AUTH_SECRET="build-time-placeholder-not-used-at-runtime" \
    NEXTAUTH_URL="http://localhost:3000" \
    NEXT_TELEMETRY_DISABLED=1 \
    NODE_ENV=production

RUN npx prisma generate
RUN npm run build

# A self-contained Prisma CLI install, kept apart from the app's tree.
#
# The runtime image only carries Next's traced dependencies, and the CLI's
# closure is much wider than it looks — cherry-picking `prisma` and `@prisma`
# by hand misses transitive requirements such as `effect`, which surface as
# MODULE_NOT_FOUND at container start. Installing into its own prefix gives a
# complete, self-resolving copy to lift into the runner.
# Pinned to the version npm actually resolved for the app, so the CLI applying
# migrations can never drift from the client the app was generated against.
RUN mkdir -p /cli \
 && cd /cli \
 && npm init -y > /dev/null \
 && npm install --omit=dev --no-audit --no-fund \
      "prisma@$(node -p 'require("/app/node_modules/prisma/package.json").version')"

###############################################################################
# 3. runner — ship only the standalone server, static assets, and public files.
###############################################################################
FROM node:${NODE_VERSION}-slim AS runner
WORKDIR /app

RUN apt-get update \
 && apt-get install -y --no-install-recommends openssl ca-certificates \
 && rm -rf /var/lib/apt/lists/*

ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0

# Run unprivileged. `node` (uid 1000) already exists in the base image, but an
# explicit app user keeps ownership obvious and decoupled from the base image.
RUN groupadd --system --gid 1001 nodejs \
 && useradd --system --uid 1001 --gid nodejs --create-home --home-dir /home/nextjs nextjs

# `output: "standalone"` traces the runtime dependency graph, so node_modules
# and the source tree are intentionally absent from this stage.
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
COPY --from=builder --chown=nextjs:nodejs /app/public ./public

# --- Migration toolchain ---------------------------------------------------
# The entrypoint applies migrations before the server starts, so the schema,
# the CLI, and the config it reads all have to exist at runtime.
COPY --from=builder --chown=nextjs:nodejs /app/prisma ./prisma

# Kept in its own prefix, not merged into ./node_modules: Node resolves `effect`
# and friends by walking up from the requiring file, so the CLI finds its own
# dependencies here without colliding with Next's traced tree.
COPY --from=builder --chown=nextjs:nodejs /cli/node_modules ./prisma-cli/node_modules

# schema.prisma declares `datasource db { provider = "postgresql" }` with no
# `url` — the connection string comes from prisma.config.ts, which in turn
# imports dotenv. Without both, `migrate deploy` cannot resolve a datasource and
# every container start fails.
COPY --from=builder --chown=nextjs:nodejs /app/prisma.config.ts ./prisma.config.ts
COPY --from=builder --chown=nextjs:nodejs /app/node_modules/dotenv ./node_modules/dotenv

# prisma.config.ts sits at /app, so its `import ... from "prisma/config"`
# resolves against /app/node_modules — but the CLI lives under ./prisma-cli.
# Bridge the two prefixes rather than duplicating the package.
RUN ln -s /app/prisma-cli/node_modules/prisma /app/node_modules/prisma \
 && chown -h nextjs:nodejs /app/node_modules/prisma

# Local-disk media fallback (src/lib/storage writes to <cwd>/uploads). Created
# here so the directory is owned by the app user before the volume mounts over
# it; docker-compose binds a named volume at this path.
RUN mkdir -p /app/uploads && chown -R nextjs:nodejs /app/uploads

COPY --chown=nextjs:nodejs docker/entrypoint.sh /usr/local/bin/entrypoint.sh
# Strip CR characters before chmod: the script is authored on a Windows host, and
# a CRLF shebang makes the kernel look for `/bin/sh\r`, failing with the famously
# unhelpful "no such file or directory" on an executable that plainly exists.
RUN sed -i 's/\r$//' /usr/local/bin/entrypoint.sh \
 && chmod +x /usr/local/bin/entrypoint.sh

USER nextjs

EXPOSE 3000
VOLUME ["/app/uploads"]

# Hits the real readiness probe, which round-trips the database — an app process
# that is up but cannot reach Postgres is reported unhealthy, not healthy.
#
# Uses node's built-in fetch rather than curl/wget so the runtime image needs no
# extra HTTP client installed.
HEALTHCHECK --interval=30s --timeout=5s --start-period=40s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:3000/api/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

ENTRYPOINT ["/usr/local/bin/entrypoint.sh"]

# `server.js` is the standalone entrypoint Next emits. Running node directly
# (PID 1 via exec in the entrypoint) means SIGTERM reaches it, so `docker stop`
# shuts down gracefully instead of being killed after the timeout.
CMD ["node", "server.js"]
