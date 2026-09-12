# Architecture — Sadhan

## Key Decisions
- Next.js 16 App Router (API only, node runtime — systemd `sadhan.service` on oradb :4002 behind nginx); frontend = Vite+React SPA on Cloudflare Pages
- Multi-AI-provider BYOK model (OpenRouter primary, Groq/Workers AI fallback)
- Supabase self-hosted on India VM (Phase 19 DPDP migration)
- Job aggregation from free APIs (Adzuna, Remotive, RemoteOK)
- Feature-level DPDP consent gates before AI/processing features

## Data Flow
User → Vite SPA (CF Pages) → Next.js API (oradb :4002) → Better-Auth (oradb:4000) → Supabase (India VM) → AI provider (BYOK) → Response
Consent check (`requireConsent()`) before AI/career-ops features

## Integration Points
- Supabase (self-hosted PG 16, India VM — db, storage)
- Better-Auth (oradb:4000, `/api/auth/*` via Next.js API routes)
- OpenRouter / Groq / Workers AI (BYOK inference)
- Adzuna, Remotive, RemoteOK (job aggregation)
- Beam.cloud (ephemeral PDF generation)

## Auth Architecture
- Frontend: `/api/auth/*` Next.js API routes → Better-Auth HTTP API at `oradb:4000/api/auth/*` (canonical path `/api/auth`)
- Server-side: `getAuthUser()` (`src/lib/auth/auth.ts`) reads the `sadhan_token` cookie (or `Authorization: Bearer`) and verifies it against Better-Auth `POST /api/auth/verify` — no local JWT parsing
- Session: HttpOnly cookie `sadhan_token` + non-HttpOnly indicator `sadhan_user` (set by `src/lib/auth/cookies.ts`); the SPA reads `sadhan_user` only
- Reset-password: query-param `?token=xxx` flow via Better-Auth
