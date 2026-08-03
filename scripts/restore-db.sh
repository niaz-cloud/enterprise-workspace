#!/usr/bin/env bash
#
# Restore a dump produced by scripts/backup-db.sh.
#
#   ./scripts/restore-db.sh backups/midvoy-20260803-023000.dump
#
# DESTRUCTIVE: --clean drops and recreates every object in the target database.
# The script stops the app first so nothing writes mid-restore, and requires an
# explicit typed confirmation.

set -euo pipefail

COMPOSE_FILE="docker-compose.prod.yml"
ENV_FILE="${ENV_FILE:-.env.production}"
DUMP="${1:-}"

if [ -z "$DUMP" ]; then
  echo "Usage: $0 <path-to-dump>" >&2
  echo "Available:" >&2
  ls -1t ./backups/*.dump 2>/dev/null | head -10 >&2 || echo "  (none in ./backups)" >&2
  exit 1
fi

if [ ! -f "$DUMP" ]; then
  echo "ERROR: $DUMP not found." >&2
  exit 1
fi

# shellcheck disable=SC1090
set -a; . "./$ENV_FILE"; set +a
: "${POSTGRES_USER:?}" "${POSTGRES_DB:?}"

cat <<WARN

  !!  This will OVERWRITE the '${POSTGRES_DB}' database.
      Every row not present in the dump is destroyed.

      Dump:     $DUMP
      Modified: $(date -r "$DUMP" 2>/dev/null || echo unknown)

WARN
printf "Type the database name (%s) to proceed: " "$POSTGRES_DB"
read -r CONFIRM
[ "$CONFIRM" = "$POSTGRES_DB" ] || { echo "Aborted."; exit 1; }

echo "==> Stopping the app so nothing writes during the restore"
docker compose -f "$COMPOSE_FILE" --env-file "$ENV_FILE" stop app

echo "==> Restoring"
# --clean --if-exists makes the restore idempotent; --exit-on-error surfaces a
# genuine failure instead of leaving a half-populated schema behind.
docker compose -f "$COMPOSE_FILE" --env-file "$ENV_FILE" exec -T postgres \
  pg_restore -U "$POSTGRES_USER" -d "$POSTGRES_DB" \
    --clean --if-exists --no-owner --exit-on-error < "$DUMP"

echo "==> Restarting the app (entrypoint reapplies any pending migrations)"
docker compose -f "$COMPOSE_FILE" --env-file "$ENV_FILE" up -d app

echo "Restore complete. Verify: curl -fsS https://\${DOMAIN}/api/health"
