#!/usr/bin/env bash
#
# Postgres logical backup. Writes a compressed custom-format dump to ./backups,
# which is bind-mounted into the postgres container.
#
#   ./scripts/backup-db.sh                 # timestamped dump + prune old ones
#   BACKUP_RETAIN_DAYS=30 ./scripts/backup-db.sh
#
# Cron it on the host, e.g. nightly at 02:30:
#   30 2 * * * cd /srv/midvoy && ./scripts/backup-db.sh >> /var/log/midvoy-backup.log 2>&1
#
# This dumps the DATABASE only. Uploaded media lives in the `uploads` volume and
# is backed up separately (see DEPLOYMENT.md) unless you use Cloudinary.

set -euo pipefail

COMPOSE_FILE="docker-compose.prod.yml"
ENV_FILE="${ENV_FILE:-.env.production}"
RETAIN_DAYS="${BACKUP_RETAIN_DAYS:-14}"

# shellcheck disable=SC1090
set -a; . "./$ENV_FILE"; set +a
: "${POSTGRES_USER:?}" "${POSTGRES_DB:?}"

STAMP="$(date +%Y%m%d-%H%M%S)"
FILE="/backups/${POSTGRES_DB}-${STAMP}.dump"

mkdir -p ./backups

echo "==> Dumping ${POSTGRES_DB} → backups/${POSTGRES_DB}-${STAMP}.dump"
# -Fc (custom format) is compressed and lets pg_restore do selective/parallel
# restores — a plain SQL dump can only be replayed wholesale.
docker compose -f "$COMPOSE_FILE" --env-file "$ENV_FILE" exec -T postgres \
  pg_dump -U "$POSTGRES_USER" -d "$POSTGRES_DB" -Fc -f "$FILE"

# Fail loudly if the dump is suspiciously small — a silent 0-byte "backup" is
# worse than no backup, because it looks like success.
SIZE=$(stat -c%s "./backups/${POSTGRES_DB}-${STAMP}.dump" 2>/dev/null || echo 0)
if [ "$SIZE" -lt 1024 ]; then
  echo "ERROR: dump is ${SIZE} bytes — treating as failed." >&2
  exit 1
fi

echo "==> Wrote $(numfmt --to=iec "$SIZE" 2>/dev/null || echo "${SIZE}B")"

echo "==> Pruning dumps older than ${RETAIN_DAYS} days"
find ./backups -name "${POSTGRES_DB}-*.dump" -type f -mtime "+${RETAIN_DAYS}" -print -delete

echo "Backup complete."
