# Sadhan

> Auto-loaded by OpenCode at session start. Last updated: 2026-07-26

---

## Stack

| Layer | Technology | Version |
|-------|-----------|---------|
| Runtime | Node.js 22 (full, oradb VM) |
| Framework | Next.js | 16.3.1 |
| Database | Supabase (Self-hosted PG 16, India VM) | 2.103.0 |
| Frontend | Vite+React SPA on CF Pages (`sadhan.vayalabs.in`) + Functions proxy | react-router-dom 7 |
| Backend/API | Next.js route handlers on oradb VM (systemd `sadhan.service` :4002), exposed at https://api-sadhan.vayalabs.in (Caddy TLS) | Next 16.3.1 |
| Auth | Local JWT + Supabase sessions | — |

---

## Architecture

Career acceleration platform. Users build resumes, explore career paths, get AI-powered recommendations, and track job applications. Multi-AI-provider architecture: OpenRouter (primary), Groq, Workers AI — user brings their own API keys (BYOK model). Job aggregation from Adzuna, Remotive, RemoteOK, and other free APIs. Career-ops modules for skills gap analysis, learning plans, and interview prep. Supabase backend self-hosted on India VM (Phase 19 migration complete). Consent-based data processing (DPDP).

---

## Key Decisions

| Decision | Choice | Rationale |
|----------|--------|-----------|
| AI strategy | Multi-provider with BYOK | Users provide own API keys; no central AI cost. OpenRouter primary, Groq/Workers AI fallbacks |
| Runtime | Node.js (full) — standalone build on oradb | Built on laptop (VM RAM too tight), rsync artifact to /opt/sadhan, systemd restart |
| Auth | Local JWT + Supabase sessions | Better-Auth was decommissioned on 2026-12-01. `sadhan_token` is a signed local JWT; only its hash is stored so logout revokes the session |
| Job aggregation | Multi-source free APIs | Adzuna, Remotive, RemoteOK, We Work Remotely, Jooble — no paid feeds |
| DPDP consent | Feature-level opt-in per first use | `consent_records` table checked via `requireConsent()` before AI/processing features |
| PDF generation | Browser print via Puppeteer-like service | Beam.cloud for ephemeral compute; browser-print as fallback |

---

## Data Model

| Entity | Key Fields | PII? | Retention |
|--------|-----------|------|-----------|
| Users | email, name, avatar_url | Yes | Until deletion request |
| Resumes | raw_text, parsed_skills, file_url | Yes | Until deletion request |
| Job listings | title, company, url, salary_range | No | 30 days (cache) |
| Applications | user_id, job_id, status, notes | Yes | Until deletion request |
| Career plans | user_id, goals, skills_gap, timeline | Yes | Until deletion request |
| Consent records | user_id, feature, granted_at, revoked_at | Yes | Permanent (audit) |
| AI cache | prompt_hash, response, model, tokens | No | 7 days |

---

## External Dependencies

| Service | Purpose | Data Shared | DPDP Status |
|---------|---------|-------------|-------------|
| Supabase (self-hosted) | Local auth, database, storage | User profiles, resumes, session/token hashes | ✅ India VM (Phase 19) |
| OpenRouter | Primary AI inference | User prompts, API key | 🔴 User-provided key; Phase 23 |
| Groq | AI inference fallback | User prompts, API key | 🔴 User-provided key; Phase 23 |
| Workers AI | AI inference fallback | User prompts | 🔴 Phase 23 |
| Adzuna API | Job search | Search queries | 🟢 No PII |
| SerpAPI | Google Jobs | Search queries | 🟢 No PII |
| Beam.cloud | Ephemeral PDF compute | Resume content | 🔴 Phase 23 |
| Cloudflare Pages | Hosting, edge runtime | Request metadata | 🟢 CDN only |

---

## Security

| Measure | Status |
|---------|--------|
| CSP headers | ✅ Set in layout |
| Rate limiting | ✅ Redis on Node API routes + in-memory middleware (60 req/min) |
| Audit logging | ⚠️ Basic (consent records only) |
| Encryption at rest | ✅ PG 16 (self-hosted, India VM) |
| Encryption in transit | ✅ HTTPS via Cloudflare Pages (frontend) + Caddy TLS (api-sadhan.vayalabs.in). No Cloudflare Tunnel (moved off cloudflared 2026-09-22). |
| RLS/Permissions | ✅ User-scoped policies (Phase 23 fix) |
| DPDP compliance phase | Phase 23 (implemented) |

---

## Session History

- 2026-06-15: Phase 19 migration — Supabase moved from US to self-hosted India VM (GoTrue + PostgREST)
- 2026-06-17: API routes updated for India VM backend URLs
- 2026-06-20: DPDP consent system implemented (`consent-check.ts`, `consent_records` table). Privacy/Security/Terms pages added. BYOK AI model design finalized.
- 2026-06-21: Phase 23 DPDP — RLS fixed (all tables switched from `FOR ALL USING (true)` to user-scoped), account deletion endpoint + settings UI added, consent gates added to 5 AI routes (generate-documents, career-ops, jobs/refine, evaluate, skills/gap), provider disclosure updated on privacy page (Gemini, Workers AI, OpenAI, Claude added), anon permissions revoked.
- 2026-07-22: Phase 54 — GoTrue→Better-Auth migration. Next.js API route proxies to oradb:4000; session tokens moved from localStorage to an HttpOnly cookie (`sadhan_token` + `sadhan_user`), verified against Better-Auth `/verify`.
- 2026-12-12: Better-Auth decommissioned; auth routes switched to local signed JWT sessions, PBKDF2 password hashes, and hashed single-use verification/reset tokens in the `sadhan` schema.
- 2026-12-17: Passwordless auth (KAN-408) — passwords removed. Sign-in is an emailed six-digit code or a one-time link (sampada's model); challenges live in `sadhan.auth_challenges` (`db/migrations/002-passwordless-auth.sql`, schema version 2), the account is created by the verified code, and `/api/auth/{login,register,forgot-password,reset-password,send-verification,verify-email}` are gone.
