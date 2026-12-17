# Sadhan — File Map

> Auto-loaded by OpenCode at session start. Last updated: 2026-09-12

---

## Entry Points

| Purpose | Path |
|---------|------|
| App root layout (fonts, providers, globals) | `src/app/layout.tsx` |
| Home page (landing, SSG marketing HTML) | `src/app/page.tsx` |
| Middleware (in-memory rate limit, auth redirect) | `src/middleware.ts` |
| SPA entry (Vite, `frontend/`) | `frontend/src/main.tsx` + `frontend/src/App.tsx` |
| CF Pages proxy (`/api/*` → oradb, `/auth/v2/session` pass-through) | `frontend/functions/[[path]].js` |

---

## Routes / Pages

The user-facing UI is the Vite SPA in `frontend/src/pages/` (BrowserRouter). The Next App Router pages below remain for the VM-hosted app and mirror the same routes.

| Route | SPA file | Next file | Auth | Purpose |
|-------|----------|-----------|------|---------|
| `/` | `pages/Home.tsx` | `src/app/page.tsx` | Public | Landing |
| `/login` | `pages/Login.tsx` | `src/app/login/page.tsx` | Public | Login form |
| `/register` | `pages/Register.tsx` | `src/app/register/page.tsx` | Public | Registration form |
| `/reset-password` | `pages/ResetPassword.tsx` | `src/app/reset-password/page.tsx` | Public | Password reset |
| `/verify-email` | `pages/VerifyEmail.tsx` | `src/app/verify-email/page.tsx` | Public | Email verification |
| `/dashboard` | `pages/Dashboard.tsx` | `src/app/dashboard/page.tsx` | Auth | Main dashboard |
| `/jobs` | `pages/Jobs.tsx` | `src/app/jobs/page.tsx` | Auth | Job search/browse |
| `/jobs/[id]` | `pages/JobDetail.tsx` | `src/app/jobs/[id]/page.tsx` | Auth | Job detail |
| `/apply` | `pages/Apply.tsx` | `src/app/apply/page.tsx` | Auth | Apply flow |
| `/cv` | `pages/CV.tsx` | `src/app/cv/page.tsx` | Auth | Resume/CV builder |
| `/onboarding` | `pages/Onboarding.tsx` | `src/app/onboarding/page.tsx` | Auth | First-time setup |
| `/settings` | `pages/Settings.tsx` | `src/app/settings/page.tsx` | Auth | User settings |
| `/learning-plans` | `pages/LearningPlans.tsx` | `src/app/learning-plans/page.tsx` | Auth | Learning plans |
| `/learning-plans/[id]` | `pages/LearningPlanDetail.tsx` | `src/app/learning-plans/[id]/page.tsx` | Auth | Plan detail |
| `/applications` | `pages/Applications.tsx` | `src/app/applications/page.tsx` | Auth | Track applications |
| `/guide` | `pages/Guide.tsx` | `src/app/guide/page.tsx` | Public | Static career guide |
| `/privacy` | `pages/Privacy.tsx` | `src/app/privacy/page.tsx` | Public | DPDP privacy policy |
| `/terms` | `pages/Terms.tsx` | `src/app/terms/page.tsx` | Public | Terms of service |
| `/security` | `pages/Security.tsx` | `src/app/security/page.tsx` | Public | Security information |
| `/auth/v2/session` | `pages/Session.tsx` | — | Public | Local session check |

Auth gate: `frontend/src/RequireAuth.tsx` (signed-out users redirected to `/login`; public paths allowed).

---

## API Endpoints

All routes are `src/app/api/**/route.ts`. Everything is auth-required except `/api/health` and `/api/auth/verify-email`. Runner endpoints (`/api/scan/claim`, `/api/scan/report`) authenticate via Bearer runner token and use the service-role Supabase client.

| Method | Path | Handler |
|--------|------|---------|
| GET | `/api/health` | `health/route.ts` |
| POST | `/api/auth` (sign out) | `auth/route.ts` |
| POST | `/api/auth/login` | `auth/login/route.ts` |
| POST | `/api/auth/register` | `auth/register/route.ts` |
| POST | `/api/auth/forgot-password` | `auth/forgot-password/route.ts` |
| POST | `/api/auth/reset-password` | `auth/reset-password/route.ts` |
| POST | `/api/auth/send-verification` | `auth/send-verification/route.ts` |
| GET | `/api/auth/verify-email` | `auth/verify-email/route.ts` |
| POST | `/api/account/delete` | `account/delete/route.ts` |
| POST | `/api/ai` | `ai/route.ts` |
| POST | `/api/ai/generate-documents` | `ai/generate-documents/route.ts` |
| GET/POST/PATCH/DELETE | `/api/applications` | `applications/route.ts` |
| GET/PUT/DELETE | `/api/applications/[id]` | `applications/[id]/route.ts` |
| POST | `/api/apply` | `apply/route.ts` |
| GET/POST | `/api/approvals` | `approvals/route.ts` |
| POST | `/api/approvals/[id]` | `approvals/[id]/route.ts` |
| POST | `/api/career-ops` | `career-ops/route.ts` |
| GET/POST | `/api/compute/runners` | `compute/runners/route.ts` |
| PATCH/DELETE | `/api/compute/runners/[id]` | `compute/runners/[id]/route.ts` |
| POST | `/api/cv/generate` | `cv/generate/route.ts` |
| POST | `/api/evaluate` | `evaluate/route.ts` |
| POST | `/api/hunt/toggle` | `hunt/toggle/route.ts` |
| POST | `/api/jobs/[id]/apply` | `jobs/[id]/apply/route.ts` |
| GET | `/api/jobs/listings` | `jobs/listings/route.ts` |
| POST | `/api/jobs/refine` | `jobs/refine/route.ts` |
| POST | `/api/jobs/refresh` | `jobs/refresh/route.ts` |
| GET | `/api/jobs/search` | `jobs/search/route.ts` |
| GET/POST | `/api/learning-plans` | `learning-plans/route.ts` |
| GET/PUT/DELETE | `/api/learning-plans/[id]` | `learning-plans/[id]/route.ts` |
| GET/POST | `/api/notifications` | `notifications/route.ts` |
| PUT | `/api/notifications/read` | `notifications/read/route.ts` |
| GET | `/api/notifications/unread-count` | `notifications/unread-count/route.ts` |
| POST | `/api/portal/connect` | `portal/connect/route.ts` |
| DELETE | `/api/portal/disconnect` | `portal/disconnect/route.ts` |
| GET/POST/PUT | `/api/profile` | `profile/route.ts` |
| POST | `/api/profile/preferences` | `profile/preferences/route.ts` |
| POST | `/api/profile/enrich` | `profile/enrich/route.ts` |
| POST | `/api/resume/upload` | `resume/upload/route.ts` |
| POST/GET | `/api/scan` | `scan/route.ts` |
| POST | `/api/scan/enqueue` | `scan/enqueue/route.ts` |
| POST | `/api/scan/claim` | `scan/claim/route.ts` |
| POST | `/api/scan/report` | `scan/report/route.ts` |
| GET | `/api/scan/jobs` | `scan/jobs/route.ts` |
| GET/POST | `/api/settings/ai` | `settings/ai/route.ts` |
| POST | `/api/settings/ai/test` | `settings/ai/test/route.ts` |
| GET/POST | `/api/settings/consent` | `settings/consent/route.ts` |
| POST | `/api/skills/gap-analysis` | `skills/gap-analysis/route.ts` |
| GET | `/api/stats` | `stats/route.ts` |

---

## Key Libs (`src/lib/`)

| Area | Files |
|------|-------|
| Auth | `auth/auth.ts` (getAuthUser/requireAuth), `auth/auth-local.ts` (local JWT, passwords, sessions, single-use tokens), `auth/cookies.ts` |
| Database | `db/supabase.ts` (schema `sadhan`; service-role + per-user clients), `db/schema.ts` (schema-version check for `/api/health`) |
| Env config | `config/env.ts` (typed env validation) |
| AI | `ai/orchestrator.ts` (BYOK: OpenRouter primary, Groq/Workers AI fallback), `ai/ai-cache.ts`, `ai/generate-cover.ts`, `ai/tailor-resume.ts`, `ai/cover-letter.ts`, `ai/prompts.ts` |
| Jobs | `jobs/aggregator.ts`, `jobs/adzuna.ts`, `jobs/remotive.ts`, `jobs/serpapi.ts`, `jobs/government.ts`, `jobs/dedupe.ts`, `jobs/matcher.ts` |
| Career ops | `career-ops/scan.ts`, `career-ops/evaluate.ts`, `career-ops/evaluate-ai.ts`, `career-ops/cv.ts`, `career-ops/learning-plan.ts`, `career-ops/config.ts`, `career-ops/types.ts` |
| DPDP consent | `dpdp/consent-check.ts` (`requireConsent`), `dpdp/consent.ts` |
| Security | `security/credential-vault.ts` (AES-256-GCM key vault), `security/runner-token.ts` |
| Rate limiting | `rates/redis-rate-limit.ts` (Node API routes, fail-open), `rates/rate-limit.ts` |
| Email | `email/sendEmail.ts`, `email/verification.ts` |
| Profile | `profile/enrichment.ts` (GitHub enrichment) |
| Types | `types/types.ts` |
| Other | `fetch.ts` (retry wrapper), `hooks/use-fetch.ts` (SWR) |

---

## Configuration

| File | Purpose |
|------|---------|
| `next.config.mjs` | `output: standalone`; security headers (CSP, HSTS, X-Frame-Options, Referrer-Policy) |
| `tsconfig.json` | TypeScript strict mode, `@/*` path alias |
| `postcss.config.mjs` + `eslint.config.mjs` | Tailwind CSS v4 + ESLint flat config |
| `package.json` | Scripts: `dev`, `build`, `test`, `lint` |
| `.env.example` | All required env vars with documentation |
| `frontend/package.json` | Vite SPA scripts (`dev`, `build`, `typecheck`, `preview`) |

---

## Deployment

| File | Purpose |
|------|---------|
| `scripts/deploy.sh` | Health-gated standalone deploy to oradb (rsync + systemd, rollback supported); blocks when the DB schema is behind; `AUTO_MIGRATE=1` applies the pending migrations first |
| `scripts/apply-migrations.sh` | Applies the pending `db/migrations/*.sql` to oradb (manual step — the deploy never runs SQL unless `AUTO_MIGRATE` is on) |
| `scripts/sadhan-deploy-gate.sh` | Forced-command gate: the CI deploy key may run only these commands (checked by `scripts/test-deploy-gate.sh`) |
| `db/migrations/` | Ordered SQL migrations + `version.json` (the schema version the build requires) |
| `scripts/smoke.sh` | Post-deploy smoke tests (health, feed freshness, scan round-trip) |
| `scripts/scan-worker.mjs` | Reference BYOC runner worker (poll `/api/scan/claim`, report `/api/scan/report`) |
| `deploy/scan-worker.mjs` | Standalone runner worker for BYOC (see README) |
| `src/middleware.ts` | In-memory rate limit, auth redirect, path protection |
| `frontend/functions/[[path]].js` | CF Pages same-origin proxy: `/api/*` → oradb:4002, `/auth/v2/session` pass-through |
| `docs/DEPLOYMENT.md` | Full deploy + rollback + env var reference |
| `docs/RUNNER.md` | BYOC runner contract (claim/report payloads, caps, lifecycle) |

---

## Tests

| File | Covers |
|------|--------|
| `__tests__/health.test.ts` | `/api/health` |
| `__tests__/migrations.test.ts` | `db/migrations` manifest + pending-migration logic |
| `__tests__/dedupe.test.ts` | Job dedupe |
| `__tests__/government.test.ts` | Government job feed |
| `__tests__/matcher.test.ts` | Job-resume matcher |