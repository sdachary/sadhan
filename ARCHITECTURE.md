# Architecture — Sadhan

## Key Decisions
- Next.js 15 App Router, deployed via `@cloudflare/next-on-pages`
- Multi-AI-provider BYOK model (OpenRouter primary, Groq/Workers AI fallback)
- Supabase self-hosted on India VM (Phase 19 DPDP migration)
- Job aggregation from free APIs (Adzuna, Remotive, RemoteOK)
- Feature-level DPDP consent gates before AI/processing features

## Data Flow
User → Next.js edge → Better-Auth (oradb:4000) → Supabase (India VM) → AI provider (BYOK) → Response
Consent check (`requireConsent()`) before AI/career-ops features

## Integration Points
- Supabase (self-hosted PG 16, India VM — db, storage)
- Better-Auth (oradb:4000, `/api/auth/*` via Next.js API routes)
- OpenRouter / Groq / Workers AI (BYOK inference)
- Adzuna, Remotive, RemoteOK (job aggregation)
- Beam.cloud (ephemeral PDF generation)

## Auth Architecture
- Frontend: `/api/auth/*` Next.js API routes → Better-Auth HTTP API at `oradb:4000/api/auth/*`
- Server-side: `jose.createRemoteJWKSet(new URL('...oradb:4000/api/auth/.well-known/jwks.json'))` for JWT verification in `getAuthUser()`
- Session: localStorage (`sadhan_token`, `sadhan_user`), `Authorization: Bearer <token>` in `getAuthHeader()`
- Reset-password: query-param `?token=xxx` flow via Better-Auth
