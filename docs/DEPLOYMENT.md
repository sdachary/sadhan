# Deployment Guide

## Overview

Two independent surfaces:

| Surface | What | Where | Deploy method |
|---------|------|-------|---------------|
| **SPA + Proxy** | Vite React app + CF Functions proxy (`/api/*` → API) | Cloudflare Pages | Git-connected: push to `sdachary/sadhan` → auto build |
| **Next.js API** | Standalone Next.js server (port 4002) | `oradb` VM (Ubuntu) | `scripts/deploy.sh` (health-gated, rsync + systemd) via GitHub Actions: build on a hosted runner, deploy from the `oradev` runner |

**Live URLs**
- SPA: `https://sadhan.vayalabs.in`
- API (public TLS): `https://api-sadhan.vayalabs.in`
- API (nip.io): `http://sadhan.140.245.227.176.nip.io`
- API (direct): `http://140.245.227.176:4002` (internal only)

**CF Pages config (already set)**
- Root directory: `frontend`
- Build command: `npm ci && npm run build`
- Output directory: `dist`
- Framework: None (Vite SPA)

---

## Deploy & Rollback

### Standard deploy (API only)

```bash
# From repo root on your laptop
scripts/deploy.sh
```

What it does:
1. Verifies clean git tree + `.env.local` not tracked
2. **Schema preflight**: reads the running release's schema version and stops
   if the database is behind the version this build needs (see
   [Database migrations](#database-migrations-detect--block))
3. `npm ci && npm run build` locally (fails loud if `.next/standalone` missing)
4. Rsyncs `.next/standalone/`, `.next/static/` → `static/`, `public/` to `oradb:/opt/sadhan/releases/<timestamp>`
5. Symlinks `/opt/sadhan/.env.local` into the release (never copies env)
6. Flips `/opt/sadhan/current` → new release
7. `systemctl restart sadhan` (WorkingDirectory=/opt/sadhan/current)
8. Polls `curl -fsS http://127.0.0.1:4002/api/health` up to 90s (the health
   endpoint also fails when the schema is behind)
9. **Only on success** leaves `current` on new release; prunes old releases (keep 5)

### CI deploy (push to main)

`Deploy sadhan API` runs in two stages:

| Stage | Runner | What it does |
|-------|--------|--------------|
| `build` | `ubuntu-latest` (GitHub-hosted) | `npm ci` + `npm run build`, packs `.next/standalone`, `.next/static` and `public` into `api-bundle.tgz` |
| `deploy` | `oradev` (self-hosted runner `oradev-sadhan`) | downloads the bundle, `scripts/deploy.sh --bundle` rsyncs it to `oradb`, flips `current`, restarts, health-gates |

**Why two runners:** oradb's SSH port is not reachable from GitHub-hosted
runners — the OCI security list opens `:22` only to oradev (from the laptop
`140.245.227.176:22` times out while `:443` connects). The build stays on the
hosted runner because oradev is a micro-box (954 MiB) and the platform rule is
no heavy CPU there.

**Credentials:** the deploy job uses the `SADHAN_DEPLOY_KEY` secret, which is
pinned in oradb's `authorized_keys` to the forced-command gate
`/usr/local/bin/sadhan-deploy-gate.sh`. The gate allowlists exactly the
commands `scripts/deploy.sh` sends (`mkdir`, `rsync --server`, `ln -sfn`,
`systemctl restart` / `is-active`, `curl .../api/health`, release prune, and —
only for `AUTO_MIGRATE` — one numbered migration file through `psql`) and
executes nothing else — the CI-held key cannot open a shell.

**Runner (on oradev):** `/home/ubuntu/actions-runner-sadhan`, systemd unit
`actions-runner-sadhan.service` (runs as `ubuntu`, `Restart=always`).
Registered to `sdachary/sadhan` only; labels `self-hosted`, `Linux`, `X64`,
`oradev`.

### Dry run

```bash
scripts/deploy.sh --dry-run
```

Prints the plan without executing.

### Rollback

**Auto-rollback**: happens within the same deploy run if health check fails.

**Manual rollback** (from any state):

```bash
scripts/deploy.sh --rollback
```

Flips `current` to the previous release, restarts, and re-polls health (60s). On success prints `rollback to <release> done`; exits non-zero if the previous release also fails its health check.

### Override via env

| Variable | Default | Purpose |
|----------|---------|---------|
| `DEPLOY_HOST` | `oradb` | SSH host alias |
| `SERVICE` | `sadhan` | systemd unit name |
| `HEALTH_URL` | `http://127.0.0.1:4002/api/health` | Health endpoint to poll |
| `KEEP_RELEASES` | `5` | Releases to retain |

Example:
```bash
DEPLOY_HOST=oradb SERVICE=sadhan KEEP_RELEASES=3 scripts/deploy.sh
```

---

## Smoke Tests

```bash
scripts/smoke.sh
```

Checks (each labeled PASS/FAIL, exits non-zero on any failure):

1. **nip.io health**: `GET /api/health` → 200 JSON `{status: "ok"}`
2. **Local health**: SSH to `oradb`, `curl http://127.0.0.1:4002/api/health` → 200 JSON `{status: "ok"}`
3. **Feed freshness**: `GET /api/jobs/listings` → 200 (follows redirect if unauth)
4. **Scan round-trip** (post-Bite-4): prints command for owner to run later

Override:
```bash
DEPLOY_HOST=oradb NIP_IO_URL=http://sadhan.140.245.227.176.nip.io scripts/smoke.sh
```

---

## Environment Variables

### Required (API on oradb)

| Variable | Value | Notes |
|----------|-------|-------|
| `SUPABASE_URL` | `http://127.0.0.1` | Caddy's loopback listener on `:80` rewrites `/rest/v1/` → PostgREST (`:3000`) and picks the `sadhan` schema via `Accept-Profile`. **Do NOT use direct PostgREST :3000** (supabase-js appends `/rest/v1/`). This replaced the nginx rewrite when nginx was retired on 2026-10-11. |
| `SUPABASE_ANON_KEY` | `<anon-jwt>` | From Supabase project settings |
| `JWT_SECRET` | `<32-byte hex>` | Required; signs local `sadhan_token` sessions (no default). Kept in `Work/.secrets/sops/sadhan.env` so `restore-env.sh sadhan oradb` does not drop it. |
| `APP_URL` | `https://api-sadhan.vayalabs.in` | API base URL used by frontend |
| `CREDENTIAL_VAULT_KEY` | `<32-byte hex>` | Required for BYOK/BYOC (Phase 2, hardened tasks #164-#167) |
| `SYNC_SCHEMA` | `sadhan` | Career-ops pipeline bridge schema (oradb cron → sadhan DB) |
| `SCAN_RUNNER_TOKEN` | `<token>` | Bite 4: oradev engine auth for `POST /api/scan/report` |

### Supabase REST route (oradb)

supabase-js always requests `<SUPABASE_URL>/rest/v1/<table>` and selects the schema
with an `Accept-Profile` header, so something has to strip the `/rest/v1/` prefix
before PostgREST sees it. nginx used to do that on port 80; it was retired on
2026-10-11 and nothing replaced it, so every database call in the API failed with
`fetch failed` until 2026-12-17 (KAN-402).

Caddy now does it, loopback-only:

```
http://127.0.0.1:80 {
	bind 127.0.0.1
	handle_path /rest/v1/* {
		reverse_proxy 127.0.0.1:3000
	}
}
```

Loopback-only (`bind 127.0.0.1`) keeps the route off the public interface even
though the OCI security list still carries port 80. `SUPABASE_URL` therefore stays
`http://127.0.0.1` — the value `shared.env` provides, so `restore-env.sh` cannot
clobber it.

### Database migrations (detect + block)

The deploy pipeline ships code only: it does **not** run migrations. A schema
change therefore needs the SQL applied to the `postgres` database on oradb, then
a PostgREST cache reload. Since KAN-404 that gap is **detected, not silent**:

| Piece | Where | What it does |
|-------|-------|--------------|
| Migrations | `db/migrations/NNN-name.sql` | Ordered SQL, one version per file. Each file ends by stamping its own version. |
| Manifest | `db/migrations/version.json` | The version the build needs (`schemaVersion`) + the file list. Single source of truth — the API imports it, the deploy script reads it, the test checks it. |
| Ledger | `sadhan.schema_meta` (in the DB) | `key='schema_version'` → the version the database is on. |
| Check | `src/lib/db/schema.ts` → `GET /api/health` | Reads the ledger, compares it with the required version. Behind ⇒ **503** `{"status":"degraded","schema":{"current":0,"required":1,"ok":false}}`. |
| Block | `scripts/deploy.sh` (preflight) | Before it touches the box, the deploy reads the running release's schema version and **refuses to deploy** when the database is behind. |
| Apply | `scripts/apply-migrations.sh` | The one deliberate step: applies every pending migration in order, one transaction each, verifies the stamp, then reloads the PostgREST cache. |

**Adding a migration**

1. Write `db/migrations/NNN-name.sql` (the next number), ending with:
   ```sql
   INSERT INTO sadhan.schema_meta (key, value) VALUES ('schema_version', 'NNN')
     ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now();
   NOTIFY pgrst, 'reload schema';
   ```
2. Add it to `db/migrations/version.json` and set `schemaVersion` to `NNN`.
   `npm test` fails if the manifest and the directory disagree.
3. Apply it, then merge:
   ```bash
   scripts/apply-migrations.sh --check    # what is pending
   scripts/apply-migrations.sh            # apply it
   ```
   Applying **before** the merge keeps the merge-triggered deploy green; if the
   migration lands first, the deploy blocks with the same message and a
   `workflow_dispatch` re-run goes green.
4. The deploy workflow triggers on `db/**` as well as `src/**`, so a migration
   bump always reaches the running release.

**Applying by hand** (the script is just a wrapper):

```bash
# on oradb
sudo -u postgres psql -d postgres -v ON_ERROR_STOP=1 -f <migration>.sql
sudo -u postgres psql -d postgres -tAc "NOTIFY pgrst, 'reload schema';"
```

PostgREST listens on the `pgrst` channel, so the `NOTIFY` is what makes new
tables and columns visible. Local auth's migration is
`docs/schema-migration-local-auth.sql` (applied 2026-12-17); the schema-version
ledger is `db/migrations/001-bootstrap-schema-meta.sql` (applied 2026-12-17);
the passwordless-auth migration is
`db/migrations/002-passwordless-auth.sql` (applied 2026-12-17 — it adds
`sadhan.auth_challenges` and drops the password columns and token tables, so
it must be applied **before** the passwordless API is deployed).

### Auto-apply (AUTO_MIGRATE)

The deploy can apply the pending migrations itself. **Off by default** — a
migration that goes wrong is a production incident, and the CI-held key
running SQL is the one thing the deploy gate has to police.

Turn it on per run:

```bash
gh workflow run deploy-api.yml --repo sdachary/sadhan --ref main -f auto_migrate=true
```

or for every push deploy, set the repository variable
`SADHAN_AUTO_MIGRATE=1` (Settings → Secrets and variables → Actions →
Variables).

What it does, in order:

1. The build packs `db/migrations` into the bundle; the deploy rsyncs it to
   `<release>/migrations/`.
2. The deploy reads the schema version the **running** release reports
   (`GET /api/health` → `schema.current`). If the running release does not
   report it (an old release), the deploy stops — it will not guess.
3. With `AUTO_MIGRATE` on, the schema preflight no longer blocks: the pending
   migrations are applied from the release that is already on its way.
4. Every migration newer than that version is applied through the gate:
   `sudo -n -u postgres psql -d postgres -v ON_ERROR_STOP=1 --single-transaction
   -f <release>/migrations/<file>.sql`. One transaction per file, so a failure
   leaves nothing half-applied.
5. A failed migration aborts the deploy **before** the release is flipped — the
   previous release keeps serving, and the deploy job goes red. The same goes
   for a migration that applied but did not move the ledger: the deploy re-reads
   the version and refuses to flip.
6. The migration ends with `NOTIFY pgrst, 'reload schema'` (delivered when its
   transaction commits), and the deploy waits 3 s for PostgREST to reload — the
   new table has to be in its cache before the release serves a request.
7. The flip then happens and the health gate re-reads the version, so a
   migration that did not take is caught there too.

**Every migration must end with the PostgREST reload**, otherwise the new
schema is invisible to the API until PostgREST happens to reload:

```sql
NOTIFY pgrst, 'reload schema';
```

The gate allowlist (`scripts/sadhan-deploy-gate.sh`) gained exactly two rules
for this: rsyncing into `<release>/migrations`, and running one numbered
migration file from it. `scripts/test-deploy-gate.sh` checks the allowlist
offline — the gate executes what it allows, so it is never probed against
production.


### Optional (AI / Job APIs)

| Variable | Purpose |
|----------|---------|
| `GEMINI_API_KEY` | Google AI |
| `OPENAI_API_KEY` | OpenAI |
| `ADZUNA_APP_ID` / `ADZUNA_APP_KEY` | Adzuna job search |
| `SERPAPI_KEY` | SerpAPI job search |

### Explicit NO list (must not exist)

| Convention | Reason |
|------------|--------|
| Legacy Kanban-sync API key env var | Kanban sync removed in Bite 1 — do not reintroduce |
| Old Cloudflare Pages + Next.js build artifacts under `.vercel/` | Replaced by the Vite SPA in `frontend/` |
| `NEXT_PUBLIC_APP_URL` | Frontend is separate Vite SPA, not Next.js |

### Frontend (CF Pages)

Set in Cloudflare Pages dashboard → Settings → Environment variables:
- `VITE_API_URL` = `https://api-sadhan.vayalabs.in`

---

## Pipeline

### Today (oradb)

| Component | Schedule | Status |
|-----------|----------|--------|
| `careerops-scan.service` + `careerops-scan.timer` | 00:31 UTC daily | **FAILED** (known, will be replaced) |
| Steps | 1. `node scan.mjs` — scrape portals<br>2. upsert jobs to PG<br>3. `node scripts/evaluate-jobs.mjs` — keyword-score (eval_score) | Current oradb pipeline |

Jobs appear on dashboard sorted by `eval_score`. "Apply" saves to applications table.

### From Bite 4 (oradev)

| Component | Schedule | Notes |
|-----------|----------|-------|
| Scan engine | Own systemd timer on **oradev** | BYOC runner (separate VM) |
| Ingest | `POST /api/scan/report` to oradb | Single-ingest rule: one scan/tenant/run (DB constraint) |
| Auth | `SCAN_RUNNER_TOKEN` header | Bearer token, validated by API middleware |

**Timeline**: Bite 4 moves engine to oradev. oradb timer disabled after cutover.

---

## Capacity & Limits

### API (oradb, `sadhan.service`)

| Resource | Limit | Implementation |
|----------|-------|----------------|
| Memory (cgroup) | `MemoryMax=384M` `MemoryHigh=288M` | systemd drop-in |
| Node heap | `--max-old-space-size=256` | `NODE_OPTIONS` in service |
| Rate limit | 60 req/min | In-memory middleware (already present) |
| PG shared_buffers | 128M | PostgREST config |
| PG connections | Capped | PgBouncer or pooler |
| PG statement_timeout | Set | Prevents runaway queries |

### Engine (oradev, Bite 4)

| Resource | Limit |
|----------|-------|
| Memory (cgroup) | `MemoryMax=320M` |

### Scan Queue

- Parallelism: 2–4 concurrent scans
- One scan per tenant per run (enforced by unique constraint on `scan_runs(tenant_id, started_at)`)

### Micro-box Rule

**No LLM compute / heavy CPU on platform boxes (oradb, oradev).**  
All model inference runs BYOK (user keys) or BYOC (dedicated runner VMs). Platform boxes only orchestrate, store, and serve.

### OOM / Swap Watch

```bash
# Check memory pressure
free -m
dmesg | grep -i oom

# Docker prune runbook (run on oradb/oradev as needed)
docker system prune -af --volumes
# oradb: ~2.4 GB reclaimable | oradev: ~1 GB stale images
```

---

## Resilience

### Health-Gated Deploys
`scripts/deploy.sh` only promotes a release after health endpoint returns 200 `{status: "ok"}` for up to 90s. Auto-rollback on failure.

### Smoke Tests
`scripts/smoke.sh` validates API, local endpoint, and feed freshness post-deploy. Run manually or wire into CI.

### Gatus Monitors (external, configured separately)

| Monitor | Check | Alert threshold |
|---------|-------|-----------------|
| API health | `GET /api/health` | Down > 1 min |
| PG liveness | `SELECT 1` via PostgREST | Down > 1 min |
| Engine staleness | Last successful `scan_runs.ended_at` | No success in 24h |
| CF Pages availability | `GET /` on SPA | Down > 1 min |

### Nightly Backup

```bash
# On oradb (cron 02:00 UTC)
pg_dump -h 127.0.0.1 -p 5432 -U postgres -n sadhan sadhan > /opt/backups/sadhan_$(date +%Y%m%d).sql
# Rsync copy to oradev
rsync -az /opt/backups/ oradev:/opt/backups/sadhan/
```

**Restore runbook**: `psql -h 127.0.0.1 -U postgres sadhan < /opt/backups/sadhan_<date>.sql`

### Stale-Feed UX

Frontend shows `"last synced Xh ago"` instead of a spinner when feed data is older than threshold. Prevents perceived hangs during scan delays.

---

## Quick Reference

```bash
# Deploy API
scripts/deploy.sh

# Dry run
scripts/deploy.sh --dry-run

# Rollback
scripts/deploy.sh --rollback

# Smoke test
scripts/smoke.sh

# Service status (on oradb)
systemctl status sadhan
journalctl -u sadhan -f

# View current release
readlink -f /opt/sadhan/current

# List releases
ls -1dt /opt/sadhan/releases/*
```

---

## Project Name

This project is **sadhan**. Deployment docs, scripts, and env conventions are current; legacy branding and old deploy tooling have been removed.