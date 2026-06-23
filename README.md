---
project: unnati
type: 
status: active
priority: medium
tags: [project/unnati]
---

![CI](https://github.com/sdachary/unnati/actions/workflows/ci.yml/badge.svg)

# Unnati

**AI-powered job search assistant** that automates tedious parts of job hunting while keeping you in control.

---

## MCP Integration

Connected to **MCP Hub** (`localhost:3000`):

```bash
curl -H "X-API-Key: $MCP_API_KEY" localhost:3000/api/health
```

**Task flow:**
- Job search automation → Indra workflow
- AI resume tailoring → Claude Code via `/api/ai/execute`
- Job matching → Gemini for fast analysis

---

## Authentication

- **Users**: Supabase Auth (email/password)
- **Routes**: `/login`, `/register`, `/dashboard`
- **Supabase**: Self-hosted on India VM (`140.245.227.176`) — PostgreSQL 16 + GoTrue (port 9999) + PostgREST behind Nginx

---

## Features

- **Auto job search** - Unnati searches portals based on your preferences
- **Smart applications** - AI tailors your resume and cover letter
- **Approval workflow** - Review before applying
- **Multi-portal support** - LinkedIn, Indeed, Naukri, Glassdoor, Foundit

---

## Tech Stack

- **Frontend**: Next.js 15 (App Router, Edge Runtime)
- **Styling**: Tailwind CSS v4
- **Backend**: Cloudflare Pages (Serverless)
- **Database**: Supabase (PostgreSQL with RLS, India `ap-south-1`)
- **Auth**: Supabase Auth (PKCE)
- **AI**: BYOK (Bring Your Own Key) — Groq, OpenRouter, Gemini, OpenAI, Claude

---

## Deploy Status

**Live at:** Cloudflare Pages (auto-deployed from `main` branch)

| Environment | URL | Auto-deploy |
|-------------|-----|-------------|
| Production | Cloudflare Pages | On push to `main` |

### Required env vars (Cloudflare dashboard)

| Variable | Required | Notes |
|----------|----------|-------|
| `SUPABASE_URL` | ✅ | Shared Supabase instance |
| `SUPABASE_ANON_KEY` | ✅ | Anon key for client auth |
| `NEXT_PUBLIC_SUPABASE_URL` | ✅ | Same as SUPABASE_URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | ✅ | Same as SUPABASE_ANON_KEY |
| `CREDENTIAL_VAULT_KEY` | ✅ | AES-256-GCM master key |

### Optional env vars

| Variable | Purpose |
|----------|---------|
| `SUPABASE_SERVICE_ROLE_KEY` | Admin operations (future use) |

### Free tier usage

- **No API key required** — base app works with keyword matching
- **Premium AI features** — configure your own AI provider key in Settings
- **Encryption** — API keys encrypted at rest (AES-256-GCM), never logged

---

## Quick Start

```bash
# Install
npm install

# Copy env template
cp .env.example .env.local

# Run dev
npm run dev

# Build for Cloudflare Pages
npm run pages:build
```

1.  **Database**: Schema lives in `docs/schema.sql`. Run migrations in order from `docs/` directory.
2.  **Deploy**: Push to `main` — Cloudflare Pages auto-deploys.

---

## Navigation

| Route | Description |
|-------|-------------|
| `/` | **Dashboard**: Overview and recent activity |
| `/jobs` | **Jobs**: Browse and search job listings |
| `/applications` | **Applications**: Track applications |
| `/settings` | **Settings**: AI provider config + Privacy & Consent |
| `/analytics` | **Analytics**: Job search metrics |

---

## DPDP Compliance

Unnati complies with the **Digital Personal Data Protection Act, 2023 (India)**:

- **DPO:** Deepak Achary — dpo@kubera.app
- **Consent:** Granular per-feature opt-in (Settings → Privacy & Consent)
- **Data localization:** All data stored in India (Supabase Mumbai)
- **Right to deletion:** 48h cooling period with cancel option
- **Encryption:** AES-256-GCM for API keys at rest, TLS 1.3 in transit
- **Audit:** All PII access logged

---

## Development

```bash
npm run dev       # Dev server
npm run build     # Next.js build
npm run pages:build  # Cloudflare Pages build
```

---

## License

MIT