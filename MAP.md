# Sadhan — File Map

> Auto-loaded by OpenCode at session start. Last updated: 2026-06-20

---

## Entry Points

| Purpose | Path |
|---------|------|
| App root layout (fonts, providers, globals) | `src/app/layout.tsx` |
| Home page (landing) | `src/app/page.tsx` |
| Middleware (rate limiting, auth redirect) | `src/middleware.ts` |

---

## Routes / Pages

| Route | File | Auth | Purpose |
|-------|------|------|---------|
| `/` | `src/app/page.tsx` | Public | Landing page |
| `/login` | `src/app/login/page.tsx` | Public | Login form |
| `/register` | `src/app/register/page.tsx` | Public | Registration form |
| `/reset-password` | `src/app/reset-password/page.tsx` | Public | Password reset |
| `/dashboard` | `src/app/dashboard/page.tsx` | Auth | Main dashboard |
| `/cv` | `src/app/cv/page.tsx` | Auth | Resume/CV builder |
| `/onboarding` | `src/app/onboarding/page.tsx` | Auth | First-time setup |
| `/settings` | `src/app/settings/page.tsx` | Auth | User settings |
| `/jobs` | `src/app/jobs/page.tsx` | Auth | Job search/browse |
| `/jobs/[id]` | `src/app/jobs/[id]/page.tsx` | Auth | Job detail |
| `/applications` | `src/app/applications/page.tsx` | Auth | Track applications |
| `/guide` | `src/app/guide/page.tsx` | Auth | Career guide |
| `/privacy` | `src/app/privacy/page.tsx` | Public | DPDP privacy policy |
| `/terms` | `src/app/terms/page.tsx` | Public | Terms of service |
| `/security` | `src/app/security/page.tsx` | Public | Security information |

---

## API Endpoints

| Method | Path | Handler | Auth |
|--------|------|---------|------|
| GET | `/api/health` | `src/app/api/health/route.ts` | Public |
| POST | `/api/auth` | `src/app/api/auth/route.ts` | Public |
| POST | `/api/ai` | `src/app/api/ai/route.ts` | Auth + Consent |
| POST | `/api/ai/generate-documents` | `src/app/api/ai/generate-documents/route.ts` | Auth + Consent |
| POST | `/api/ai-cache` | `src/app/api/ai-cache/route.ts` | Auth |
| POST | `/api/batch` | `src/app/api/batch/route.ts` | Auth |
| POST | `/api/cv/generate` | `src/app/api/cv/generate/route.ts` | Auth |
| POST | `/api/resume/upload` | `src/app/api/resume/upload/route.ts` | Auth |
| POST | `/api/scan` | `src/app/api/scan/route.ts` | Auth |
| POST | `/api/apply` | `src/app/api/apply/route.ts` | Auth |
| GET | `/api/jobs/listings` | `src/app/api/jobs/listings/route.ts` | Auth |
| GET | `/api/jobs/search` | `src/app/api/jobs/search/route.ts` | Public |
| POST | `/api/jobs/refresh` | `src/app/api/jobs/refresh/route.ts` | Auth |
| POST | `/api/jobs/refine` | `src/app/api/jobs/refine/route.ts` | Auth + Consent |
| GET/POST | `/api/profile` | `src/app/api/profile/route.ts` | Auth |
| POST | `/api/profile/preferences` | `src/app/api/profile/preferences/route.ts` | Auth |
| POST | `/api/profile/enrich` | `src/app/api/profile/enrich/route.ts` | Auth + Consent |
| POST | `/api/evaluate` | `src/app/api/evaluate/route.ts` | Auth + Consent |
| POST | `/api/career-ops` | `src/app/api/career-ops/route.ts` | Auth + Consent |
| POST | `/api/skills/gap-analysis` | `src/app/api/skills/gap-analysis/route.ts` | Auth + Consent |
| POST | `/api/settings/ai` | `src/app/api/settings/ai/route.ts` | Auth |
| POST | `/api/settings/ai/test` | `src/app/api/settings/ai/test/route.ts` | Auth |
| POST | `/api/settings/consent` | `src/app/api/settings/consent/route.ts` | Auth |
| POST | `/api/hunt/toggle` | `src/app/api/hunt/toggle/route.ts` | Auth |
| POST | `/api/portal/connect` | `src/app/api/portal/connect/route.ts` | Auth |
| POST | `/api/portal/disconnect` | `src/app/api/portal/disconnect/route.ts` | Auth |

---

## Models / Schema

| Entity | File | Key Relationships |
|--------|------|-------------------|
| Auth types | `src/lib/types.ts` | User sessions, JWT |
| Env config | `src/lib/env.ts` | All typed env vars |
| AI cache | `src/lib/ai-cache.ts` | Prompt hash → cached response |
| Profile enrichment | `src/lib/profile-enrichment.ts` | User profiles → external data |
| Activities | `src/lib/activities.ts` | User activity log |
| Matcher | `src/lib/matcher.ts` | Job-resume matching logic |
| Consent | `src/lib/dpdp/consent-check.ts` | `consent_records` table |
| Career ops types | `src/lib/career-ops/types.ts` | Scan, CV, learning plan types |

---

## Configuration

| File | Purpose |
|------|---------|
| `next.config.mjs` | Next.js config (empty — uses defaults) |
| `tsconfig.json` | TypeScript strict mode, `@/*` path alias |
| `postcss.config.mjs` | Tailwind CSS v4 PostCSS plugin |
| `eslint.config.mjs` | ESLint flat config (Next.js + TypeScript) |
| `package.json` | Scripts: `dev`, `build`, `test`, `lint` |
| `.env.example` | All required env vars with documentation |

---

## Deployment

| File | Purpose |
|------|---------|
| `wrangler.toml` | (Not present — not used; frontend deploys to Cloudflare Pages as a Vite SPA) |
| `src/middleware.ts` | Rate limiting, auth redirect, path protection |

---

## Key Files Quick Reference

| What | Where |
|------|-------|
| OpenRouter AI client | `src/lib/ai/openrouter.ts` |
| Groq AI client | `src/lib/ai/groq.ts` |
| Workers AI client | `src/lib/ai/workers-ai.ts` |
| AI provider orchestrator | `src/lib/ai/orchestrator.ts` |
| AI prompts | `src/lib/ai/prompts.ts` |
| Cover letter generator | `src/lib/ai/cover-letter.ts` |
| Resume tailor | `src/lib/ai/tailor-resume.ts` |
| Supabase client | `src/lib/supabase.ts` |
| Auth middleware | `src/middleware.ts` |
| DPDP consent check | `src/lib/dpdp/consent-check.ts` |
| Rate limiter | `src/lib/security/rate-limit.ts` |
| Credential vault | `src/lib/security/credential-vault.ts` |
| Error handler | `src/lib/errors/handler.ts` |
| Job aggregator | `src/lib/jobs/aggregator.ts` |
| Job dedupe | `src/lib/jobs/dedupe.ts` |
| PDF generator | `src/lib/pdf/generator.ts` |
| Browser print PDF | `src/lib/pdf/browser-print.ts` |
| Beam PDF | `src/lib/pdf/beam.ts` |
| Career ops config | `src/lib/career-ops/config.ts` |
| Career ops scanner | `src/lib/career-ops/scan.ts` |
| Career ops evaluation | `src/lib/career-ops/evaluate.ts` |
| Career ops CV | `src/lib/career-ops/cv.ts` |
| Career ops learning plan | `src/lib/career-ops/learning-plan.ts` |
| Automation timeline | `src/lib/automation/timeline.ts` |
| Automation cleanup | `src/lib/automation/cleanup.ts` |
| Automation status workflow | `src/lib/automation/status-workflow.ts` |
| Automation notifications | `src/lib/automation/notification-triggers.ts` |
| Analytics | `src/lib/analytics/index.ts` |
| Health check test | `__tests__/health.test.ts` |
| Error page | `src/app/error.tsx` |
| Loading page | `src/app/loading.tsx` |
