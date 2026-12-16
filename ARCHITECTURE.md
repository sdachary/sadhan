# Architecture — Sadhan

## Key Decisions
- Next.js 16 App Router (API only, node runtime — systemd `sadhan.service` on oradb :4002 behind nginx); frontend = Vite+React SPA on Cloudflare Pages
- Multi-AI-provider BYOK model (OpenRouter primary, Groq/Workers AI fallback)
- Supabase self-hosted on India VM (Phase 19 DPDP migration)
- Job aggregation from free APIs (Adzuna, Remotive, RemoteOK)
- Feature-level DPDP consent gates before AI/processing features

## Data Flow
User → Vite SPA (CF Pages) → Next.js API (oradb :4002) → local JWT auth + Supabase (India VM) → AI provider (BYOK) → Response
Consent check (`requireConsent()`) before AI/career-ops features

## Integration Points
- Supabase (self-hosted PG 16, India VM — db, storage)
- Local auth (`/api/auth/*` Next.js routes; JWT sessions and token hashes in Supabase)
- OpenRouter / Groq / Workers AI (BYOK inference)
- Adzuna, Remotive, RemoteOK (job aggregation)
- Beam.cloud (ephemeral PDF generation)

## Auth Architecture
- Frontend: `/api/auth/*` Next.js API routes use the local auth implementation directly
- Server-side: `getAuthUser()` (`src/lib/auth/auth.ts`) reads the `sadhan_token` cookie (or `Authorization: Bearer`), verifies its HMAC signature and expiry, and confirms the stored session hash is still active
- Session: HttpOnly cookie `sadhan_token` + non-HttpOnly indicator `sadhan_user` (set by `src/lib/auth/cookies.ts`); the SPA reads `sadhan_user` only
- Password reset and email verification: hashed, expiring, single-use tokens stored in the `sadhan` schema
