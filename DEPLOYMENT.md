# Deployment Guide

Production deployment of this application to a single VPS using Docker Compose,
Nginx, and Let's Encrypt.

---

## Architecture — read this first

```
                Internet
                    │
              ┌─────▼─────┐   ports 80/443 (the ONLY published ports)
              │   nginx   │   TLS termination, gzip, rate limits, caching
              └─────┬─────┘
                    │  frontend network
              ┌─────▼─────────────────────────┐
              │   app  (Next.js, port 3000)   │
              │   /  ·  /admin  ·  /api       │
              └─────┬─────────────────────────┘
                    │  backend network (internal: true)
              ┌─────▼─────┐
              │ postgres  │   no published port
              └─────┬─────┘
                    │
        volumes: postgres-data · uploads · certbot-conf · certbot-www
```

### Why one app container, not three

The deployment brief asked for separate **Frontend**, **Admin**, and **Backend
API** containers. That is not possible for this repository, and forcing it would
break the application.

This is **one Next.js application**. The public site
(`src/app/(landing)`), the admin dashboard (`src/app/admin`), and the API
(`src/app/api`) are route groups inside a single App Router, compiled into a
single build output. They share the root layout, the middleware
(`src/proxy.ts`), the server-action runtime, and the same `.next` build
manifest.

Splitting them across containers would mean building the identical image three
times and routing a third of the routes to each — tripling memory for no
isolation benefit, and breaking server actions and client-side navigation, which
assume one origin serving one build manifest.

Nginx therefore proxies `/`, `/admin`, and `/api` to the same upstream. They are
separated in the config only to apply different caching and rate-limit policy —
`/admin` is `no-store`, `/api/auth/callback/credentials` is tightly throttled.

**Scaling** is horizontal: run more replicas of `app` behind nginx. That works
because the app is stateless — sessions are JWT cookies and uploads go to a
shared volume or Cloudinary.

---

## Prerequisites

- A VPS (2 GB RAM minimum; 4 GB recommended — the image build is memory-hungry,
  though with the CI pipeline the VPS only ever *pulls*)
- Docker Engine 24+ and the Compose v2 plugin
- DNS **A records for both `example.com` and `www.example.com`** pointing at the
  VPS. Both are required — the certificate covers both names and issuance fails
  if either does not resolve.
- Ports 80 and 443 open

---

## First deployment

```bash
git clone <repo> /srv/midvoy && cd /srv/midvoy

cp .env.production.example .env.production
chmod 600 .env.production          # secrets — keep them off other accounts
${EDITOR:-nano} .env.production    # see "Environment variables" below

# Issues the TLS certificate and starts nginx. Run this BEFORE `up -d`:
# nginx cannot start without a certificate, and certbot cannot validate
# without nginx. This script breaks that cycle.
chmod +x scripts/*.sh
./scripts/init-letsencrypt.sh

# Start everything. The app entrypoint waits for Postgres and runs
# `prisma migrate deploy` before the server accepts traffic.
docker compose -f docker-compose.prod.yml --env-file .env.production up -d

# Seed the first Super Admin (ADMIN_SEED_* vars must be set), then the CMS.
docker compose -f docker-compose.prod.yml --env-file .env.production \
  exec app node_modules/.bin/prisma db seed
```

Verify:

```bash
curl -fsS https://example.com/api/health      # {"status":"ok","database":"up"}
curl -sSI http://example.com | head -1        # 301 → https
```

---

## Environment variables

Full annotated list in `.env.production.example`. The ones that will bite you:

| Variable | Notes |
|---|---|
| `DOMAIN` | Apex only, no scheme, no trailing slash. |
| `NEXTAUTH_URL` | Must be the exact public HTTPS origin. A mismatch silently breaks sign-in redirects and session cookies. |
| `AUTH_SECRET` | `node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"`. Rotating it invalidates every session. |
| `POSTGRES_PASSWORD` | `openssl rand -base64 32`. Changing it after first boot does **not** change the existing database role — see Troubleshooting. |
| `CLOUDINARY_*` | Optional. Without it, uploads go to the `uploads` volume on this host. |
| `RESEND_API_KEY` | Optional. Without it, lead emails are skipped — submissions are still saved. |
| `APP_IMAGE` | Set by CI to the commit-tagged GHCR image. Also the rollback lever. |

`docker-compose.prod.yml` uses `${VAR:?}` for the non-optional ones, so a missing
value fails immediately with a named error instead of booting a broken stack.

---

## CI/CD

`.github/workflows/deploy.yml` runs on push to `main`:

```
lint + tsc  ─┐
             ├─→ build image ─→ push to GHCR ─→ ssh VPS ─→ pull ─→ up -d
compose cfg ─┘                                    └→ migrate deploy (entrypoint)
                                                  └→ poll container health
```

Any failing stage stops the pipeline before the server is touched. The deploy
job polls the **container's** health status rather than the public URL, so it
verifies the new container specifically and does not depend on DNS or TLS being
resolvable from inside the box.

Required repository secrets:

| Secret | Purpose |
|---|---|
| `VPS_HOST`, `VPS_USER`, `VPS_SSH_KEY` | SSH access. Use a deploy-only key. |
| `VPS_PORT` | Optional, defaults to 22. |
| `VPS_APP_DIR` | e.g. `/srv/midvoy`. |

`GITHUB_TOKEN` is provided automatically and is what pushes to GHCR.

> **Tests:** this repository has no test runner (`package.json` defines
> `dev`/`build`/`start`/`lint` only). The pipeline's `Tests` step is an explicit
> placeholder that says so rather than implying coverage that does not exist.

---

## Routine operations

```bash
# Shorthand used below
alias dc='docker compose -f docker-compose.prod.yml --env-file .env.production'

dc ps                      # status + health
dc logs -f app             # follow app logs
dc logs --tail=100 nginx
dc restart app

dc exec postgres psql -U "$POSTGRES_USER" -d "$POSTGRES_DB"   # psql shell
```

### Update

CI handles this on push to `main`. Manual equivalent:

```bash
dc pull app && dc up -d
```

### Rollback

Images are tagged by commit SHA, so rollback is a retag — no rebuild:

```bash
sed -i 's#^APP_IMAGE=.*#APP_IMAGE=ghcr.io/<owner>/<repo>:<previous-sha>#' .env.production
dc up -d app
```

> Rolling back **code** does not roll back **migrations**. Prisma migrations are
> forward-only. If the bad release added a destructive migration, restore from a
> dump (below) instead.

### Backups

```bash
./scripts/backup-db.sh                    # → ./backups/<db>-<timestamp>.dump
BACKUP_RETAIN_DAYS=30 ./scripts/backup-db.sh
```

Cron it nightly:

```
30 2 * * * cd /srv/midvoy && ./scripts/backup-db.sh >> /var/log/midvoy-backup.log 2>&1
```

The script fails loudly if the dump is under 1 KB — a silent zero-byte "backup"
is worse than none, because it looks like success.

**Media is not in the database.** If you are not using Cloudinary, back the
uploads volume up too:

```bash
docker run --rm -v midvoy_uploads:/data -v "$PWD/backups:/backup" \
  busybox tar czf /backup/uploads-$(date +%F).tar.gz -C /data .
```

### Restore

```bash
./scripts/restore-db.sh backups/midvoy-20260803-023000.dump
```

Destructive and interactive: it stops the app, requires you to type the database
name, restores with `--clean`, then restarts.

### SSL renewal

Automatic. The `certbot` service attempts renewal every 12 h; nginx reloads
every 6 h to pick up a new certificate without dropping connections. Let's
Encrypt only replaces a certificate inside its final 30 days.

```bash
dc exec certbot certbot certificates          # expiry dates
dc exec certbot certbot renew --dry-run       # rehearse renewal
```

---

## Security posture

Implemented here:

- Postgres and the app publish **no host ports**; only nginx binds 80/443. The
  `backend` network is `internal: true`, so the database has no route off-host
  even if the firewall is wrong.
- The app runs as a **non-root** user (uid 1001), with `no-new-privileges`.
- TLS 1.2/1.3 only, modern ciphers, OCSP stapling, HSTS.
- Rate limits: 20 r/s on `/api/`, **5 r/min** on the credentials callback.
- Secrets come from `.env.production` at runtime. The Dockerfile's build-time
  `ENV` values are inert placeholders — every secret the app reads is a
  server-side runtime lookup, so nothing sensitive is baked into a layer.
- Log rotation on every service (10 MB × 5).

Still yours to do on the host:

```bash
ufw default deny incoming && ufw allow OpenSSH && ufw allow 80,443/tcp && ufw enable
```

Also: disable SSH password auth, and set HSTS `preload` only once you are
certain every subdomain will serve HTTPS permanently — preload is effectively
irreversible.

---

## Troubleshooting

**`app` stuck restarting.** Check `dc logs app`. The entrypoint exits non-zero
if migrations fail, deliberately: a server running against a half-migrated
schema corrupts data. A restart loop is the intended loud signal.

**"Database unreachable after 30 attempts".** Postgres never became healthy.
`dc logs postgres`. Most often the volume holds a cluster initialised with a
*different* password — `POSTGRES_PASSWORD` only applies on first init and is
ignored afterwards. Either set the old password, or `ALTER USER … PASSWORD` from
inside psql.

**Certificate issuance fails.** Both `example.com` *and* `www.example.com` must
resolve to this host before running the script. Test the challenge path over
plain HTTP first:

```bash
dc exec nginx sh -c 'echo hello > /var/www/certbot/test'
curl http://example.com/.well-known/acme-challenge/test     # → hello
```

Let's Encrypt allows 5 failures per hostname per hour. Iterate with
`CERTBOT_STAGING=1`, then set it back to `0` and re-run.

**Sign-in redirects to the wrong host, or the session drops immediately.**
`NEXTAUTH_URL` does not match the browser's origin exactly (scheme, `www`,
trailing slash).

**`npm ci` fails in the Docker build with `Missing: @emnapi/... from lock file`.**

This recurs, so it is worth understanding rather than just fixing.

`@emnapi/core` and `@emnapi/runtime` are transitive dependencies of sharp
(Next.js image optimization) that npm only resolves **on Linux**. Running
`npm install` on a Windows host silently strips them from `package-lock.json`,
and `npm ci` — which requires the lockfile to be exactly in sync — then fails on
any Linux machine, including Docker and CI.

The trap: `npm install` on Windows re-breaks it every time. After any dependency
change made on Windows, regenerate the lockfile on Linux and commit it:

```bash
docker run --rm -v "$PWD:/w" -w /w node:22-slim \
  npm install --package-lock-only --ignore-scripts
```

The result is a superset — it keeps the `win32` entries, so local Windows
development is unaffected. Verify before committing:

```bash
grep -c '"node_modules/@emnapi/runtime"' package-lock.json   # must be 1
```

Because CI runs `npm ci` on Linux, a stripped lockfile fails the pipeline before
it can reach the server rather than breaking production.

**Admin edits do not appear on the public site.** Pages in `src/app/(landing)`
are `force-dynamic` precisely to prevent this. If someone removes that export,
the pages revert to build-time prerendering and freeze their content until the
next deploy.
