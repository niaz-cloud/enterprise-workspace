#!/bin/sh
# Container entrypoint: wait for Postgres, apply migrations, then hand off to the
# Next.js server as PID 1.
#
# `set -e` matters here: if migrations fail we must NOT start the app, because a
# server running against a half-migrated schema corrupts data in ways that are
# painful to unwind. Failing fast lets the restart policy retry, and a container
# stuck in a restart loop is a far louder signal than silent breakage.
set -e

echo "[entrypoint] Starting release process…"

# depends_on with a healthcheck already gates startup, but that only covers the
# first boot. This also covers Postgres restarting underneath a running stack.
if [ "${SKIP_DB_WAIT:-false}" != "true" ]; then
  echo "[entrypoint] Waiting for the database…"
  i=0
  max_attempts="${DB_WAIT_ATTEMPTS:-30}"
  until node -e "
const { Client } = require('pg');
const c = new Client({ connectionString: process.env.DATABASE_URL });
c.connect().then(() => c.end()).then(() => process.exit(0)).catch(() => process.exit(1));
" 2>/dev/null; do
    i=$((i + 1))
    if [ "$i" -ge "$max_attempts" ]; then
      echo "[entrypoint] Database unreachable after ${max_attempts} attempts — aborting." >&2
      exit 1
    fi
    echo "[entrypoint]   attempt ${i}/${max_attempts} — retrying in 2s"
    sleep 2
  done
  echo "[entrypoint] Database is reachable."
fi

# `migrate deploy` only applies already-generated migrations. Unlike `migrate
# dev` it never prompts, never generates, and never resets — the only form that
# is safe to run unattended against production data.
if [ "${RUN_MIGRATIONS:-true}" = "true" ]; then
  echo "[entrypoint] Applying database migrations…"
  # Invoke prisma's real entry point from its own prefix, NOT
  # node_modules/.bin/prisma: that bin is a symlink in a normal install, and
  # `COPY` dereferences it into a plain file in .bin/, after which prisma
  # resolves its sibling .wasm assets relative to the wrong directory and dies
  # with ENOENT on prisma_schema_build_bg.wasm.
  #
  # cwd stays /app so the CLI picks up prisma.config.ts and prisma/schema.prisma.
  node ./prisma-cli/node_modules/prisma/build/index.js migrate deploy
  echo "[entrypoint] Migrations applied."
else
  echo "[entrypoint] RUN_MIGRATIONS=false — skipping migrations."
fi

echo "[entrypoint] Launching: $*"
# `exec` replaces the shell so the Node process becomes PID 1 and receives
# SIGTERM directly from `docker stop`, giving Next.js a clean shutdown instead
# of being SIGKILLed after the grace period.
exec "$@"
