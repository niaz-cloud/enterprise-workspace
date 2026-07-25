#!/usr/bin/env bash
set -euo pipefail

# Restores a backup produced by scripts/db-backup.sh.
#
# SAFE BY DEFAULT: restores into a NEW, separately-named database
# (${POSTGRES_DB}_restore_<timestamp>) — the live database is never touched.
# To instead overwrite the live database, pass --force-overwrite-live and
# then type the database name at the prompt to confirm; anything else aborts.
#
# Usage:
#   POSTGRES_USER=... POSTGRES_DB=... scripts/db-restore.sh <backup-file.sql.gz> [--force-overwrite-live] [compose-file] [project-name]

BACKUP_FILE="${1:?Usage: db-restore.sh <backup-file.sql.gz> [--force-overwrite-live] [compose-file] [project-name]}"
shift

FORCE_OVERWRITE=false
if [ "${1:-}" = "--force-overwrite-live" ]; then
  FORCE_OVERWRITE=true
  shift
fi

COMPOSE_FILE="${1:-compose.production.yml}"
PROJECT_NAME="${2:-}"

if [ ! -f "$BACKUP_FILE" ]; then
  echo "Error: backup file not found: $BACKUP_FILE" >&2
  exit 1
fi

if [ -z "${POSTGRES_USER:-}" ] || [ -z "${POSTGRES_DB:-}" ]; then
  echo "Error: POSTGRES_USER and POSTGRES_DB must be set (e.g. 'set -a; source .env; set +a')." >&2
  exit 1
fi

COMPOSE_ARGS=(-f "$COMPOSE_FILE")
if [ -n "$PROJECT_NAME" ]; then
  COMPOSE_ARGS+=(-p "$PROJECT_NAME")
fi

if [ "$FORCE_OVERWRITE" = true ]; then
  TARGET_DB="$POSTGRES_DB"
  echo "!!! DESTRUCTIVE: this will DROP and permanently replace the LIVE database '${TARGET_DB}'. !!!"
  read -r -p "Type the database name (${TARGET_DB}) to confirm, anything else aborts: " CONFIRM
  if [ "$CONFIRM" != "$TARGET_DB" ]; then
    echo "Confirmation did not match. Aborting — nothing was changed." >&2
    exit 1
  fi
  echo "Dropping existing '${TARGET_DB}' ..."
  docker compose "${COMPOSE_ARGS[@]}" exec -T postgres \
    psql -v ON_ERROR_STOP=1 -U "$POSTGRES_USER" -d postgres -c "DROP DATABASE IF EXISTS \"${TARGET_DB}\";"
else
  TARGET_DB="${POSTGRES_DB}_restore_$(date -u +%Y%m%dT%H%M%SZ)"
  echo "Restoring into a NEW database '${TARGET_DB}' — the live '${POSTGRES_DB}' is not touched."
fi

echo "Creating database '${TARGET_DB}' ..."
docker compose "${COMPOSE_ARGS[@]}" exec -T postgres \
  psql -v ON_ERROR_STOP=1 -U "$POSTGRES_USER" -d postgres -c "CREATE DATABASE \"${TARGET_DB}\";"

echo "Restoring ${BACKUP_FILE} into '${TARGET_DB}' ..."
gunzip -c "$BACKUP_FILE" | docker compose "${COMPOSE_ARGS[@]}" exec -T postgres \
  psql -v ON_ERROR_STOP=1 -U "$POSTGRES_USER" -d "$TARGET_DB"

echo "Restore complete: database '${TARGET_DB}'."
if [ "$FORCE_OVERWRITE" != true ]; then
  echo "Verify it, then point DATABASE_URL at it (or rename it) to make it live."
fi
