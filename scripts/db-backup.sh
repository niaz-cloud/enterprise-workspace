#!/usr/bin/env bash
set -euo pipefail

# Backs up the Postgres database by running pg_dump *inside* the running
# `postgres` container — the host needs nothing but docker/compose, no
# Postgres client tools. Output is timestamped and gzip-compressed.
#
# Usage:
#   POSTGRES_USER=... POSTGRES_DB=... scripts/db-backup.sh [compose-file] [project-name]
#
# Typical production use (from the repo root on the VPS, after `set -a;
# source .env; set +a` to load POSTGRES_USER/POSTGRES_DB):
#   scripts/db-backup.sh compose.production.yml

COMPOSE_FILE="${1:-compose.production.yml}"
PROJECT_NAME="${2:-}"
BACKUP_DIR="${BACKUP_DIR:-./backups}"

if [ -z "${POSTGRES_USER:-}" ] || [ -z "${POSTGRES_DB:-}" ]; then
  echo "Error: POSTGRES_USER and POSTGRES_DB must be set (e.g. 'set -a; source .env; set +a')." >&2
  exit 1
fi

COMPOSE_ARGS=(-f "$COMPOSE_FILE")
if [ -n "$PROJECT_NAME" ]; then
  COMPOSE_ARGS+=(-p "$PROJECT_NAME")
fi

mkdir -p "$BACKUP_DIR"
TIMESTAMP="$(date -u +%Y%m%dT%H%M%SZ)"
OUT_FILE="${BACKUP_DIR}/${POSTGRES_DB}_${TIMESTAMP}.sql.gz"

echo "Backing up database '${POSTGRES_DB}' to ${OUT_FILE} ..."
docker compose "${COMPOSE_ARGS[@]}" exec -T postgres \
  pg_dump -U "$POSTGRES_USER" --format=plain --no-owner --no-privileges "$POSTGRES_DB" \
  | gzip > "$OUT_FILE"

SIZE="$(du -h "$OUT_FILE" | cut -f1)"
echo "Backup complete: ${OUT_FILE} (${SIZE})"
