# Sadhan — Coding Conventions

> Auto-loaded by OpenCode at session start. Last updated: 2026-06-20

---

## Code Style

| Rule | Convention |
|------|-----------|
| Indentation | Spaces, 2 |
| Naming (variables) | camelCase |
| Naming (files) | kebab-case |
| Naming (components) | PascalCase |
| Max line length | 100 |
| Quotes | Double |
| Semicolons | Required |

---

## Imports

1. External libraries (`react`, `next/*`, `@supabase/*`, etc.)
2. Internal absolute imports (`@/lib/*`, `@/components/*`)
3. Relative imports (`../*`, `./*`)
4. Types/interfaces last

Groups separated by blank line. No default exports except Next.js pages.

### Library directory structure

All business logic lives in `src/lib/` organized into subdirectory groups:

| Subdirectory | Purpose |
|-------------|---------|
| `ai/` | AI orchestration (BYOK providers), cache, prompts, document generation |
| `auth/` | Local JWT sessions, password hashing, single-use auth tokens, cookie helpers |
| `career-ops/` | Career operations: scanning, evaluation, CV gen, learning plans |
| `config/` | Environment variable validation and typed config (`env.ts`) |
| `db/` | Supabase client creation (schema `sadhan`) |
| `dpdp/` | DPDP compliance: consent checking |
| `email/` | Transactional email + verification tokens |
| `hooks/` | Client-side data fetching hook (`use-fetch.ts`, SWR) |
| `jobs/` | Job aggregation (Adzuna, Remotive, SerpAPI, Government), dedup, matcher |
| `profile/` | Profile enrichment (GitHub data) |
| `rates/` | Rate limiting (Redis on Node routes, in-memory fallback) |
| `security/` | Credential vault (AES-256-GCM), runner + verification tokens |
| `types/` | Shared TypeScript types and enums (`types.ts`) |

Import from subdirectories via the `@/lib/` alias: `@/lib/db/supabase`, `@/lib/jobs/matcher`, etc. `src/lib/` root keeps only `fetch.ts` (retry wrapper).

---

## TypeScript

- `strict: true` in `tsconfig.json` — no `any` unless absolutely necessary (explicit `// eslint-disable-next-line @typescript-eslint/no-explicit-any`)
- Prefer `interface` over `type` for object shapes
- Use `type` for unions, aliases, primitives
- Path alias `@/*` maps to `./src/*`
- ES2022 target, bundler module resolution

---

## Testing

| Aspect | Convention |
|--------|-----------|
| Framework | Vitest |
| File naming | `*.test.ts` |
| Location | `__tests__/` (mirrors `src/` structure) |
| Min coverage | 70% |
| Run command | `npm test` (vitest run) |

---

## Git

| Rule | Convention |
|------|-----------|
| Branch naming | `type/description` (e.g. `feat/resume-parser`, `fix/consent-bug`) |
| Commit style | Conventional commits: `feat:`, `fix:`, `chore:`, `docs:`, `refactor:` |
| PR template | GitHub default |

---

## Error Handling

- API routes: always return `Response.json({ error: string }, { status })` with proper HTTP codes
- Try-catch all async handlers; log to console.error in development
- Reuse `requireAuth()` (`src/lib/auth/auth.ts`) for auth — it throws `AuthError`; catch it and return 401
- No throw in middleware — use `NextResponse` redirect/response
- Client: error boundaries at page level (`src/app/error.tsx` exists)

---

## Environment Variables

| Variable | Required? | Purpose |
|----------|-----------|---------|
| `UPSTASH_REDIS_REST_URL` | Yes | Upstash Redis REST endpoint — rate limiting (works on Node **and** Cloudflare Pages Functions; ioredis/TCP could not) |
| `UPSTASH_REDIS_REST_TOKEN` | Server-only | Bearer token for the Upstash REST endpoint |
| `SUPABASE_URL` | Yes | Self-hosted PostgREST behind Caddy's loopback route on `:80` (strips `/rest/v1/`), not direct `:3000` |
| `SUPABASE_ANON_KEY` | Yes | PostgREST anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only | Service role (runner endpoints `scan/claim`, `scan/report`) |
| `JWT_SECRET` | Yes | HMAC-SHA256 secret for local `sadhan_token` sessions (no default) |
| `SADHAN_APP_URL` / `SADHAN_ENVIRONMENT` | Yes | Canonical app URL + environment |
| `CREDENTIAL_VAULT_KEY` | Yes | AES-256-GCM key for BYOK/BYOC secrets (app refuses to start without it) |
| `GEMINI_API_KEY` / `OPENAI_API_KEY` | Optional | Additional AI providers |
| `ADZUNA_APP_ID` / `ADZUNA_APP_KEY` | For job search | Adzuna job listings API |
| `SERPAPI_KEY` | For job search | Google Jobs via SerpAPI |

---

## Runtime Notes

- API runs as a **standalone Node.js server** (`next start --port 4002`, systemd `sadhan.service` on oradb behind nginx) — not Edge/Cloudflare.
- Redis-backed fixed-window rate limiting on Node API routes (`src/lib/rates/redis-rate-limit.ts`, fail-open if Redis is down); `src/middleware.ts` keeps an in-memory limiter as a coarse first line.
- Use `fetch()` for external HTTP calls; Node built-ins are available but keep handlers lightweight.
- Frontend is a separate Vite SPA (`frontend/`) — client-side fetch goes through the CF Pages function proxy (`/api/*` → oradb:4002).

---

## AI Provider Pattern

All AI calls route through the orchestrator (`src/lib/ai/orchestrator.ts`), which picks a provider per task: OpenRouter primary (incl. Gemini via router), Groq fallback, Workers AI for select tasks. Users bring their own keys (BYOK) — keys are AES-256-GCM encrypted per-user in the credential vault and decrypted only at call time via `options.apiKey`; providers with no user key are skipped.

## DPDP Consent Pattern

Before any AI processing or data access:
```ts
import { requireConsent } from '@/lib/dpdp/consent-check';
const { ok, missing } = await requireConsent(userId, 'ai_processing');
if (!ok) return Response.json({ error: 'Consent required', missing }, { status: 403 });
```

---

## Files to Avoid Editing

- `node_modules/`
- `.next/`
- `next-env.d.ts`
- `tsconfig.tsbuildinfo`
- `package-lock.json`
