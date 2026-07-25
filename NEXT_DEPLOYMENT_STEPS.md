# Enterprise Workspace: Next Deployment Steps

> **Claude Code instruction:** Read this file completely, then help execute the steps sequentially. Verify each gate before continuing. Preserve all existing work. Do not deploy to real infrastructure, create releases, merge branches, or modify production secrets without explicit user approval.

## Current state

Repository:

```text
C:\Users\Asus\OneDrive\Documents\Playground\company-website
```

Remote:

```text
https://github.com/niaz-cloud/enterprise-workspace
```

Important facts:

- This directory is a nested Git repository.
- The current local branch is `main`.
- Local `HEAD` and `origin/main` currently point to the same commit.
- The production-readiness work is still uncommitted, so GitHub cannot see it yet.
- There are approximately 156 modified files plus untracked deployment files.
- New deployment files include Docker, Compose, Caddy, tests, health routes, documentation, and GitHub Actions workflows.
- The real `.env` must remain ignored and must never be committed or printed.

## Safety rules

1. Work only inside the `company-website` repository.
2. Read `AGENTS.md` before making changes.
3. Preserve every existing modified and untracked file.
4. Never run:
   - `git reset --hard`
   - `git checkout --`
   - `git restore .`
   - `git clean`
5. Do not overwrite or reveal `.env`.
6. Do not commit credentials, uploaded files, database dumps, logs, or local secrets.
7. Do not push directly to `main`.
8. Do not merge a pull request until CI is green.
9. Do not deploy using `latest`; use an immutable `sha-...` or release tag.
10. Do not access the VPS or alter production infrastructure without explicit approval.

## Step 1: Create a production-readiness branch

Run:

```powershell
Set-Location "C:\Users\Asus\OneDrive\Documents\Playground\company-website"

git switch -c chore/production-readiness
git status --short
```

Creating the branch must preserve all current uncommitted changes.

### Gate

- The active branch is `chore/production-readiness`.
- All pre-existing modifications remain present.
- No file has been reverted or deleted unexpectedly.

## Step 2: Run final local verification

Run each command separately:

```powershell
npm run lint
npm run typecheck
npm run test:ci
npm run build
npx prisma validate
npm audit --omit=dev
docker compose config --quiet
docker compose -f compose.production.yml config --quiet
```

If production Compose requires placeholder environment variables for validation, use safe non-secret placeholders. Do not read or print the real `.env`.

If any command fails:

1. Capture the complete relevant error.
2. Diagnose the root cause.
3. Implement a targeted fix.
4. Re-run the failed command.
5. Re-run related regression checks.
6. Continue only when the gate passes.

### Gate

- Lint passes.
- Type checking passes.
- Tests pass.
- Production build passes.
- Prisma schema validates.
- The production dependency audit has no unresolved critical or high vulnerabilities.
- Development and production Compose configurations validate.

## Step 3: Verify repository hygiene

Run:

```powershell
git check-ignore .env
git ls-files .env
git diff --check
git status --short
git diff --stat
```

Expected results:

- `git check-ignore .env` prints `.env`.
- `git ls-files .env` prints nothing.
- `git diff --check` reports no whitespace errors.
- The status and diff contain only intended project work.

Because this is a large change set, review the modified and untracked filenames before staging. Do not assume every generated or temporary file belongs in the commit.

## Step 4: Stage and inspect the intended changes

If all current changes belong in this release:

```powershell
git add -A
git diff --cached --check
git diff --cached --stat
git diff --cached --name-only
```

Inspect the staged file list for:

- `.env` or other real environment files
- Private keys
- Credentials
- Database dumps
- Uploaded media or resumes
- Temporary files
- Logs
- Local build output

Safe example files such as `.env.example` and `.env.production.example` may be committed, but they must contain placeholders only.

If an unintended file is staged, unstage that exact file without deleting it:

```powershell
git restore --staged -- "path/to/unintended-file"
```

Do not use a broad restore command.

### Gate

- Only intended source, configuration, tests, workflows, scripts, and documentation are staged.
- No secrets or local artifacts are staged.
- `git diff --cached --check` passes.

## Step 5: Commit and push the branch

Commit:

```powershell
git commit -m "feat: prepare enterprise workspace for production deployment"
```

Push:

```powershell
git push -u origin chore/production-readiness
```

### Gate

- The commit succeeds.
- The branch is available on GitHub.
- The working tree contains no unexpected remaining changes.
- Nothing has been pushed directly to `main`.

## Step 6: Open the pull request

Open:

<https://github.com/niaz-cloud/enterprise-workspace/compare/main...chore/production-readiness?expand=1>

Suggested title:

```text
Production readiness: Docker, CI/CD, security and deployment pipeline
```

Suggested PR description:

```markdown
## Summary

- Fixes production build and TypeScript issues
- Adds automated tests and health/readiness endpoints
- Adds a secure multi-stage Docker build
- Adds production Docker Compose and Caddy HTTPS configuration
- Adds Prisma migration, backup, and restore workflows
- Adds CI, GHCR publishing, and protected deployment workflows
- Adds production deployment documentation

## Verification

- [ ] Lint passes
- [ ] Type checking passes
- [ ] Tests pass
- [ ] Production build passes
- [ ] Prisma validation and migrations pass
- [ ] Production dependency audit passes
- [ ] Docker images build
- [ ] Compose configurations validate
- [ ] Health and readiness checks pass
```

Monitor:

<https://github.com/niaz-cloud/enterprise-workspace/actions>

If CI fails:

1. Open the failed workflow.
2. Identify the first meaningful failing step.
3. Copy the relevant log locally.
4. Fix the root cause on `chore/production-readiness`.
5. Re-run all related local checks.
6. Commit and push the fix.
7. Wait for the PR workflow to rerun.

Do not merge while any required CI job is failing.

## Step 7: Protect `main`

After the first CI run exposes the check name, create a GitHub branch ruleset for `main`.

Recommended protections:

- Require changes through a pull request.
- Require the `build-and-test` status check.
- Require branches to be up to date before merging.
- Block force pushes.
- Block branch deletion.
- Require at least one review when another reviewer is available.

Then merge the PR only after all required checks are green.

## Step 8: Verify GHCR publishing

Merging into `main` should automatically trigger:

```text
.github/workflows/publish.yml
```

It should publish application and migration images similar to:

```text
ghcr.io/niaz-cloud/enterprise-workspace:sha-<commit>
ghcr.io/niaz-cloud/enterprise-workspace:sha-<commit>-migrator
```

Verify:

- The publish workflow succeeds.
- Both application and migrator images exist.
- An immutable `sha-...` tag exists.
- The package visibility permits the VPS to pull the images.
- A private package has an established GHCR login procedure on the VPS.

Do not rely on `latest`.

## Step 9: Prepare production infrastructure

Complete this only after CI and image publishing succeed.

Required infrastructure:

- Ubuntu 22.04 or newer VPS
- Approximately 2 vCPU and 4 GB RAM as a starting point
- Production domain
- DNS A record pointing to the VPS
- DNS AAAA record if IPv6 is used
- Inbound ports:
  - 22 for SSH
  - 80 for HTTP
  - 443 for HTTPS
- Docker Engine
- Docker Compose plugin
- Non-root deployment user in the `docker` group

Follow:

```text
docs/deployment.md
```

The production database and internal application port must not be exposed publicly.

## Step 10: Create the GitHub production environment

In the repository, navigate to:

```text
Settings → Environments → New environment
```

Create:

```text
production
```

Configure required reviewers when supported by the repository’s GitHub plan.

Add these environment secrets:

```text
VPS_HOST
VPS_SSH_USER
VPS_SSH_KEY
VPS_SSH_PORT
DEPLOY_PATH
PRODUCTION_DOMAIN
```

Notes:

- Use a non-root SSH user.
- `VPS_SSH_KEY` must be the deployment user’s private key, not the root key.
- `DEPLOY_PATH` can be `/opt/enterprise-workspace`.
- `VPS_SSH_PORT` may be omitted if the workflow safely defaults to port 22.
- Application/database secrets belong in the protected `.env` on the VPS unless a workflow explicitly requires them.

## Step 11: Configure the VPS

Follow the “Initial VPS setup” section of `docs/deployment.md`.

The deployment directory requires:

```text
compose.production.yml
Caddyfile
scripts/db-backup.sh
scripts/db-restore.sh
.env.production.example
```

Create the production environment file:

```bash
cp .env.production.example .env
chmod 600 .env
```

Populate it securely with:

- Strong PostgreSQL credentials
- Matching `DATABASE_URL`
- Production `AUTH_SECRET`
- HTTPS `NEXTAUTH_URL`
- `AUTH_TRUST_HOST=true`
- Cloudinary credentials
- Optional complete email configuration
- `DOMAIN`

Never commit this production `.env`.

If GHCR images are private, authenticate the VPS to `ghcr.io` using a narrowly scoped token with package-read access.

## Step 12: Perform the first deployment

For the first deployment, use the immutable SHA tag produced by `publish.yml`:

```text
sha-abc1234
```

Do not use `latest`.

Navigate to:

```text
GitHub → Actions → Deploy to production → Run workflow
```

Run `.github/workflows/deploy.yml` with the exact immutable image tag.

The workflow should:

1. Back up the database.
2. Pull the exact application and migrator images.
3. Start or verify PostgreSQL.
4. Apply `prisma migrate deploy`.
5. Start the application and Caddy.
6. Wait for readiness.
7. Run a smoke test.
8. Roll back the application image if readiness fails.

Production deployment requires explicit user authorization before execution.

## Step 13: Post-deployment verification

Verify:

```text
https://<production-domain>/api/health
https://<production-domain>/api/ready
```

Also verify:

- Public homepage
- Admin login and logout
- Admin authorization
- Client portal authorization
- Contact form
- Careers/application form
- Cloudinary upload and retrieval
- Transactional email
- Database persistence after application restart
- Caddy TLS certificate
- Docker restart behavior
- Database backup generation
- Restore procedure against a separate test database
- Application rollback

Do not mark production ready until these checks pass.

## Step 14: Create the first release

After the SHA-based deployment is stable, create the formal release:

```powershell
git switch main
git pull --ff-only origin main
git tag -a v0.1.0 -m "Enterprise Workspace v0.1.0"
git push origin v0.1.0
```

Verify that `publish.yml` publishes:

```text
ghcr.io/niaz-cloud/enterprise-workspace:0.1.0
ghcr.io/niaz-cloud/enterprise-workspace:0.1.0-migrator
```

Only create the tag after CI, initial publishing, and the first deployment validation have succeeded.

## Recommended immediate action

The next action is:

```powershell
Set-Location "C:\Users\Asus\OneDrive\Documents\Playground\company-website"
git switch -c chore/production-readiness
```

Then run the local verification gates before staging or pushing anything.

## Completion checklist

- [ ] Production-readiness branch created
- [ ] Local lint passes
- [ ] Local type checking passes
- [ ] Local tests pass
- [ ] Local production build passes
- [ ] Prisma validation passes
- [ ] Dependency audit gate passes
- [ ] Compose configurations validate
- [ ] No secrets are staged
- [ ] Changes committed
- [ ] Branch pushed
- [ ] Pull request opened
- [ ] GitHub CI passes
- [ ] `main` protections configured
- [ ] Pull request merged
- [ ] GHCR application image published
- [ ] GHCR migrator image published
- [ ] Production environment configured
- [ ] VPS provisioned
- [ ] Production `.env` configured securely
- [ ] SHA-tagged deployment succeeds
- [ ] Health and readiness checks pass
- [ ] Backup and restore tested
- [ ] Rollback tested
- [ ] `v0.1.0` release created
