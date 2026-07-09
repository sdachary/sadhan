# Architecture — Unnati

## Key Decisions
- Next.js 15 App Router, deployed via `@cloudflare/next-on-pages`
- Multi-AI-provider BYOK model (OpenRouter primary, Groq/Workers AI fallback)
- Supabase self-hosted on India VM (Phase 19 DPDP migration)
- Job aggregation from free APIs (Adzuna, Remotive, RemoteOK)
- Feature-level DPDP consent gates before AI/processing features

## Data Flow
User → Next.js edge → GoTrue auth → Supabase (India VM) → AI provider (BYOK) → Response
Consent check (`requireConsent()`) before AI/career-ops features

## Integration Points
- Supabase (self-hosted PG 16, India VM — auth, db, storage)
- GoTrue (self-hosted auth, India VM)
- OpenRouter / Groq / Workers AI (BYOK inference)
- Adzuna, Remotive, RemoteOK (job aggregation)
- Beam.cloud (ephemeral PDF generation)
