# Deployment

Operations guide for running Enterprise Workspace in production on an Ubuntu VPS. For local development setup, see the root [README.md](../README.md) — this document only covers production.

---

## Architecture

```
                         ┌─────────────────────────────┐
 Internet ── 80/443 ──▶  │   caddy (reverse proxy)     │
                         │   automatic HTTPS (ACME)    │
                         └──────────────┬───────────────┘
                                        │ app_net (private)
                         ┌──────────────▼───────────────┐
                         │   app (Next.js, standalone)  │  :3000 internal only
                         └──────────────┬───────────────┘
                                        │
                    ┌───────────────────┼───────────────────┐
                    │                                        │
         ┌──────────▼──────────┐                 ┌───────────▼──────────┐
         │  migrate (one-shot) │                  │  postgres (16-alpine)│
         │  prisma migrate     │ ───────────────▶ │  private, persistent │
         │  deploy, then exits │                  │  named volume        │
         └──────────────────────┘                 └───────────────────────┘
```

Four services, defined in [`compose.production.yml`](../compose.production.yml):

- **caddy** — the only service with published host ports (80/443). Terminates TLS, auto-provisions Let's Encrypt certificates, reverse-proxies to `app`.
- **app** — the Next.js production build (`Dockerfile`'s `runner` stage), running as a non-root user, no source bind mount, immutable image.
- **migrate** — one-shot `prisma migrate deploy` (`Dockerfile`'s `migrator` stage), runs to completion before `app` starts, never seeds, never resets.
- **postgres** — private (no published port), persistent named volume, only reachable from `migrate`/`app` on the internal network.

Media storage is Cloudinary (required in production — see [Environment configuration](#environment-configuration)). Transactional email is Resend (optional, degrades gracefully).

---

## Local development

See [README.md](../README.md#installation). In short: `docker compose up -d` (the *dev* `docker-compose.yml`, Postgres only), `npm install`, `npx prisma migrate deploy`, `npm run dev`.

---

## Production prerequisites

- An Ubuntu 22.04+ VPS (2 vCPU / 4GB RAM is a reasonable starting point for this app; scale up if traffic warrants).
- A domain name with a DNS **A record** pointing at the VPS's public IP (and an **AAAA record** too if the VPS has IPv6).
- Firewall: allow inbound **22** (SSH), **80** and **443** (HTTP/HTTPS). Everything else — Postgres, the app's internal port — must stay unreachable from the internet (the compose file already doesn't publish them; don't add `ports:` to `postgres` or `app`).
- Docker Engine + the Compose plugin installed on the VPS ([docs.docker.com/engine/install/ubuntu](https://docs.docker.com/engine/install/ubuntu/)). Verify with `docker compose version`.
- A non-root deploy user, a member of the `docker` group, with an SSH key pair (the private key becomes the `VPS_SSH_KEY` GitHub secret — never the root key).

## Initial VPS setup

```bash
# On the VPS, as the deploy user:
sudo mkdir -p /opt/enterprise-workspace
sudo chown "$USER":"$USER" /opt/enterprise-workspace
cd /opt/enterprise-workspace

# Copy these files from the repo (scp, git clone --depth 1, or similar) —
# the VPS does NOT need the full source tree, only deployment artifacts:
#   compose.production.yml
#   Caddyfile
#   scripts/db-backup.sh
#   scripts/db-restore.sh
#   .env.production.example
```

### Environment configuration

```bash
cp .env.production.example .env
chmod 600 .env   # contains secrets — not group/world readable
```

Fill in every value in `.env`. `src/lib/env.ts` enforces these at process boot and the app **will not start** if any is missing or invalid — see that file's production schema for the exact rules:

| Variable | Notes |
|---|---|
| `DATABASE_URL` | Point at the `postgres` service (`postgresql://user:pass@postgres:5432/db`), strong generated password — not `postgres:postgres`. |
| `AUTH_SECRET` | ≥32 chars, not a placeholder. Generate: `node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"` |
| `NEXTAUTH_URL` | The real public `https://` domain — never localhost. |
| `AUTH_TRUST_HOST` | Must be `"true"` — the app sits behind Caddy, and Auth.js only trusts the proxy's forwarded Host header when this is set (otherwise every request throws `UntrustedHost`). |
| `CLOUDINARY_CLOUD_NAME` / `_API_KEY` / `_API_SECRET` | Required — durable media storage. Without these the app would fall back to the container's local disk, which is wiped on every redeploy. |
| `RESEND_API_KEY` / `EMAIL_FROM` / `LEADS_NOTIFY_EMAIL` | Optional as a set, but if you set one you must set all three (enforced) — a half-configured sender silently misroutes mail. |
| `POSTGRES_USER` / `POSTGRES_PASSWORD` / `POSTGRES_DB` | Must match the credentials embedded in `DATABASE_URL`. |
| `DOMAIN` | Same domain as `NEXTAUTH_URL`, without the scheme — this is what Caddy requests a certificate for. |

---

## Initial deployment

From `/opt/enterprise-workspace` on the VPS:

```bash
set -a; source .env; set +a
export IMAGE_TAG=<a real published tag — see below, never "latest" for a real deploy>

docker compose -f compose.production.yml pull migrate app caddy
docker compose -f compose.production.yml up -d postgres
docker compose -f compose.production.yml up -d migrate   # applies all migrations, then exits 0
docker compose -f compose.production.yml up -d app caddy

# Verify:
docker compose -f compose.production.yml exec app node -e \
  "fetch('http://127.0.0.1:3000/api/ready').then(r=>r.text()).then(console.log)"
curl -f https://$DOMAIN/api/health
```

Images are published by [`.github/workflows/publish.yml`](../.github/workflows/publish.yml) to `ghcr.io/<owner>/<repo>` (app) and `ghcr.io/<owner>/<repo>:<tag>-migrator` (migration image) — see [GHCR image visibility](#ghcr-image-visibility) if pulls are denied.

### One-time administrator seeding

Not automatic (by design — production must never auto-seed). Run once, after the first successful migration:

```bash
docker compose -f compose.production.yml run --rm \
  -e ADMIN_SEED_NAME="..." -e ADMIN_SEED_EMAIL="..." -e ADMIN_SEED_PASSWORD="..." \
  migrate npx tsx prisma/seed.ts
```

Rotate that password immediately after first login.

---

## Safe migrations

- `migrate` only ever runs `prisma migrate deploy` — never `migrate dev`, never `db push`, never `migrate reset`.
- Re-running `migrate` (e.g. because a deploy retried) is safe: with nothing pending it prints `No pending migrations to apply` and exits 0 — verified in this repo's Phase 15 verification loop.
- Schema changes are **forward-only**. If a migration itself is the problem, the recovery path is `scripts/db-restore.sh` against the pre-deploy backup (below), not an automatic schema rollback — [`deploy.yml`](../.github/workflows/deploy.yml)'s rollback only re-points the `app` image at the previous tag, it does not revert the database.

## Database backup

```bash
set -a; source .env; set +a
scripts/db-backup.sh compose.production.yml
# → ./backups/<POSTGRES_DB>_<UTC timestamp>.sql.gz
```

Runs `pg_dump` inside the `postgres` container — no client tools needed on the host. `deploy.yml` runs this automatically before every deploy. Retention: this repo doesn't prescribe a retention policy — a simple starting point is a daily cron calling `db-backup.sh` plus `find ./backups -mtime +30 -delete`, with `backups/` also copied off-box (e.g. to object storage) since it lives on the same disk as the database it backs up.

### Restore testing

```bash
scripts/db-restore.sh ./backups/<file>.sql.gz
# → restores into a NEW database, e.g. midvoy_restore_20260101T000000Z
# the live database is untouched
```

Periodically test this against a real backup — a backup you've never restored is not verified. To actually promote a restored copy to live (destructive, requires typed confirmation):

```bash
scripts/db-restore.sh ./backups/<file>.sql.gz --force-overwrite-live
```

---

## HTTPS

Caddy (`Caddyfile`) automatically requests and renews a Let's Encrypt certificate for `$DOMAIN` on first request, provided DNS already points at the VPS and ports 80/443 are reachable — no manual certbot/cron needed. TLS state persists in the `caddy_data` volume across restarts.

## Health / readiness verification

- `GET /api/health` — liveness only, always 200 if the process is up, never touches the database.
- `GET /api/ready` — readiness, runs `SELECT 1`, 200 when the database is reachable, 503 otherwise. Neither endpoint returns secrets, stack traces, or version info.

## Logs

```bash
docker compose -f compose.production.yml logs -f app
docker compose -f compose.production.yml logs -f caddy
```

Both `app` and `caddy` are configured with `json-file` logging capped at 10MB × 3 files — bounded disk usage, no external log shipper wired up by default (add one — e.g. a Vector/Fluent Bit sidecar shipping to your log platform — if you need centralized logs).

## Monitoring guidance

At minimum, point an external uptime check (e.g. UptimeRobot, a status-page service, or your own cron) at `https://$DOMAIN/api/ready` — its 503 on DB failure is designed to be alertable. For deeper monitoring, `docker compose ps` healthcheck status and `docker stats` cover container-level signals; this repo doesn't ship a metrics/APM integration.

---

## Application upgrade

```bash
# Trigger .github/workflows/deploy.yml (workflow_dispatch) with the new
# image_tag — requires production Environment approval. It backs up,
# pulls, migrates, deploys, and smoke-tests automatically. Manually:
export IMAGE_TAG=<new tag>
docker compose -f compose.production.yml pull migrate app
docker compose -f compose.production.yml up -d migrate
docker compose -f compose.production.yml up -d app caddy
```

## Rollback

Automatic in `deploy.yml` when the post-deploy readiness/smoke check fails (redeploys the previous `app` image tag, recorded in `.current_tag` on the VPS). Manual:

```bash
export IMAGE_TAG=<previous known-good tag>
docker compose -f compose.production.yml up -d app caddy
```

Remember: this rolls back the **application** only. If the previous deploy's migration is the actual problem, restore the pre-deploy backup instead (see [Restore testing](#restore-testing)).

## Secret rotation

1. Generate the new value (e.g. a fresh `AUTH_SECRET`).
2. Update `.env` on the VPS (and the corresponding GitHub Environment secret, if it's one of `deploy.yml`'s).
3. `docker compose -f compose.production.yml up -d app` — recreates the container picking up the new env var. Rotating `AUTH_SECRET` invalidates all existing sessions (expected — users simply sign in again).
4. Rotating `POSTGRES_PASSWORD` additionally requires updating it inside Postgres itself (`ALTER USER ... WITH PASSWORD ...`) before restarting `app`, or the new `DATABASE_URL` won't authenticate.

## Incident recovery

1. Check `/api/ready` and `docker compose -f compose.production.yml ps` first — is it the app, Postgres, or Caddy/TLS?
2. `docker compose -f compose.production.yml logs --tail=200 <service>` for the failing service.
3. If data may be corrupted: stop writes (`docker compose -f compose.production.yml stop app`), assess, restore from the most recent good backup into a side database, verify, then promote.
4. If it's a bad deploy: roll back (above) before deeper investigation — restore service first, diagnose second.

---

## GitHub Actions secrets and variables

| Used by | Name | Purpose |
|---|---|---|
| `deploy.yml` (environment: `production`) | `VPS_HOST` | SSH host/IP |
| `deploy.yml` | `VPS_SSH_USER` | SSH user (non-root, in `docker` group) |
| `deploy.yml` | `VPS_SSH_KEY` | SSH private key |
| `deploy.yml` | `VPS_SSH_PORT` | SSH port (optional, defaults to 22) |
| `deploy.yml` | `DEPLOY_PATH` | Absolute path on the VPS, e.g. `/opt/enterprise-workspace` |
| `deploy.yml` | `PRODUCTION_DOMAIN` | Public domain, for the post-deploy smoke test |
| `publish.yml` | *(none — uses the built-in `GITHUB_TOKEN`)* | GHCR auth |
| `ci.yml` | *(none)* | Entirely self-contained, no secrets |

None of these exist yet in this repository — `deploy.yml` will fail fast (SSH to an unset host) until they're added, by design. Create the `production` Environment under **Settings → Environments**, add required reviewers there for deploy approval gating, then add the secrets above scoped to that environment.

## Identifying the deployed image SHA

```bash
docker compose -f compose.production.yml exec app node -p 'process.env.HOSTNAME' # container id, not the tag
# The authoritative source is the OCI label baked in at publish time:
docker inspect --format='{{index .Config.Labels "org.opencontainers.image.revision"}}' \
  $(docker compose -f compose.production.yml ps -q app)
```
Or check the `.current_tag` file in `DEPLOY_PATH` on the VPS (written by `deploy.yml` on every successful deploy), or the GHCR package page for the repository.

---

## Troubleshooting

| Symptom | Likely cause | Fix |
|---|---|---|
| Every request 500s with `UntrustedHost` in logs | `AUTH_TRUST_HOST` not `"true"`, or Caddy isn't actually in front of the app | Set `AUTH_TRUST_HOST=true`; confirm the app isn't directly internet-reachable |
| App container won't start, `env.ts` throws at boot | A required production env var is missing/invalid | Read the thrown error — it names the exact field and reason |
| `migrate` exits non-zero | Bad `DATABASE_URL`, unreachable `postgres`, or a genuinely broken migration | `docker compose logs migrate`; confirm `postgres` is healthy first |
| Caddy never gets a certificate | DNS doesn't point at the VPS yet, or 80/443 blocked by firewall/cloud security group | `dig $DOMAIN`, confirm firewall rules, check `docker compose logs caddy` |
| `docker build`/CI fails on `generateStaticParams` DB errors | Build-time `DATABASE_URL` isn't reachable/migrated (see the Dockerfile's `builder` stage comment) | Only relevant for local/manual builds — the published GHCR images are built by CI, which always has a migrated service-container DB |
| `docker pull` denied in `deploy.yml` | GHCR package is private and the VPS/token can't authenticate | See [GHCR image visibility](#ghcr-image-visibility) |

### GHCR image visibility

Images publish to `ghcr.io/<owner>/<repo>` as **private** by default. Either make the package public (GHCR package settings → Change visibility), or `docker login ghcr.io` on the VPS with a PAT that has `read:packages` scope before the first `docker compose pull`.

---

## Production-readiness checklist

- [ ] `npm run lint` / `typecheck` / `test:ci` / `build` all pass
- [ ] `npm audit --omit=dev` reports 0 critical/high
- [ ] `docker build` succeeds for both the `runner` and `migrator` targets
- [ ] Container runs as non-root (`docker run ... id` → uid ≠ 0)
- [ ] Image contains no `.env`, no `.git`, no `tests/`
- [ ] `docker compose -f compose.production.yml config` validates
- [ ] Postgres has no published host port in `compose.production.yml`
- [ ] `/api/health` and `/api/ready` behave correctly (200 / 503)
- [ ] Fresh-DB migration + a second idempotent run both succeed
- [ ] `.env` on the VPS is `chmod 600`, not committed anywhere
- [ ] DNS A/AAAA records point at the VPS; 80/443 reachable; 22 restricted
- [ ] `production` GitHub Environment exists with required reviewers configured
- [ ] All secrets in the [table above](#github-actions-secrets-and-variables) are set
- [ ] A backup has been taken **and test-restored** at least once
- [ ] Rollback procedure has been rehearsed at least once (even in staging)
