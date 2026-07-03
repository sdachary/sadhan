# Unnati — Coding Conventions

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
| `ai/` | AI provider clients (OpenRouter, Groq, Workers AI), orchestrator, prompts |
| `analytics/` | Dashboard statistics computation |
| `auth/` | Server-side JWT extraction from request headers |
| `automation/` | Background workflows: cleanup, timeline, status state machine, notifications |
| `career-ops/` | Career operations: evaluation, scanning, CV gen, learning plans |
| `config/` | Environment variable validation and typed config |
| `db/` | Supabase client creation and database access |
| `dpdp/` | DPDP compliance: consent checking (server + browser) |
| `errors/` | Centralized API error handling |
| `interview/` | STAR story bank, interview question generator |
| `jobs/` | Job aggregation (Adzuna, Remotive, Government), dedup, matcher, processor |
| `pdf/` | PDF generation via Beam.cloud and browser-print templates |
| `profile/` | Profile enrichment (GitHub data) |
| `security/` | Credential vault, rate limiting |
| `types/` | Shared TypeScript types and enums |

Import from subdirectories via the `@/lib/` alias: `@/lib/db/supabase`, `@/lib/jobs/matcher`, etc. No flat files at `src/lib/` root.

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
- No throw in Edge Runtime — use `NextResponse` error patterns
- Client: error boundaries at page level (`src/app/error.tsx` exists)
- Use `@/lib/errors/handler.ts` for centralized error formatting

---

## Environment Variables

| Variable | Required? | Purpose |
|----------|-----------|---------|
| `SUPABASE_URL` | Yes | Self-hosted PostgREST endpoint |
| `SUPABASE_ANON_KEY` | Yes | PostgREST anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | For admin ops | Service role (admin API routes) |
| `NEXT_PUBLIC_SUPABASE_URL` | Yes | Client-side Supabase URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Yes | Client-side anon key |
| `OPENROUTER_API_KEY` | User-provided | OpenRouter AI inference |
| `GROQ_API_KEY` | User-provided | Groq AI inference |
| `WORKERS_AI_*` | User-provided | Cloudflare Workers AI |
| `ADZUNA_APP_ID`/`KEY` | For job search | Adzuna job listings API |
| `SERPAPI_KEY` | For job search | Google Jobs via SerpAPI |
| `BEAM_API_KEY` | For PDF gen | Ephemeral compute (Beam.cloud) |

---

## Edge Runtime Notes

- All files in `src/app/api/*` run on Edge Runtime via Cloudflare Pages
- No `fs`, `stream`, `child_process`, or Node `crypto` in API routes
- Use Web API `crypto.subtle` for hashing
- Use `fetch()` for external HTTP calls
- Rate limiting is in-memory (middleware) — resets per instance on Cloudflare

---

## AI Provider Pattern

All AI providers implement the same interface:
```ts
interface AIProvider {
  run(prompt: string, options?: { systemPrompt?, temperature?, maxTokens? }): Promise<{ success: boolean; content?: string; error?: string; usage?: { promptTokens; completionTokens; totalTokens } }>;
}
```

Provider files in `src/lib/ai/`: `openrouter.ts`, `groq.ts`, `workers-ai.ts`, `client-provider.ts`
Orchestrator at `src/lib/ai/orchestrator.ts` — selects provider based on availability.

---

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
