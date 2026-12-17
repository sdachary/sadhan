# Sadhan

> Career acceleration platform — resumes, job aggregation, AI career ops.

## Stack

| Layer | Technology |
|-------|-----------|
| Runtime | Node.js (oradb VM) |
| Framework | Next.js 16 (API backend) |
| Frontend | Vite+React SPA (`frontend/`, Cloudflare Pages) |
| Database | Supabase (self-hosted PG 16, India VM) |
| Auth | Passwordless (email OTP + one-time link) + local JWT sessions (`sadhan_token`) |
| Deploy | SPA on sadhan.vayalabs.in (CF Pages); API on oradb :4002 → https://api-sadhan.vayalabs.in |

## Quick Start

```bash
cp .env.example .env
npm install
npm run dev
```

The Next app in this repo is the API backend. The user-facing UI is the Vite SPA in `frontend/` — run `cd frontend && npm install && npm run dev` for local development (Vite proxies `/api/*` to the backend).

## Commands

| Command | Action |
|---------|--------|
| `npm test` | Run tests (vitest) |
| `npm run build` | Build for production |
| `npm run lint` | Check code style |
| `npm run dev` | Start dev server |

## BYOC Runner

Sadhan supports Bring Your Own Compute — run a scan worker on your own machine to power job scans.

```bash
# 1. Mint a runner token in Settings -> Compute (shown once)
# 2. Create deploy/.env with:
#    SADHAN_BASE_URL=http://127.0.0.1:9402
#    RUNNER_TOKEN=<your-token>
#    POLL_INTERVAL_SECONDS=30
# 3. Start the worker:
node deploy/scan-worker.mjs
```

The worker polls `POST /api/scan/claim` for queued jobs, scans via Remotive, and reports results to `POST /api/scan/report`. Use `--once` for a single poll cycle.

## Env Vars

See `.env.example` for all required variables. Full deploy + env reference in [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md); the BYOC runner contract in [docs/RUNNER.md](docs/RUNNER.md).

## License

This project is licensed under the Apache License 2.0 — see the [LICENSE](LICENSE) file for details.
