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
- **Supabase**: Single project `facurlopyzmmrjnllsnd.supabase.co` (shared with all services)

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
- **Database**: Supabase (PostgreSQL with RLS)

---

## Quick Start

1.  **Database**: Create a project on [Supabase](https://supabase.com). Run the contents of `schema.sql` in the SQL Editor.
2.  **Deploy**: Connect your GitHub repo to **Cloudflare Pages**.
3.  **Config**: Set environment variables in the Cloudflare dashboard:
    - `SUPABASE_URL`: Your Supabase project URL.
    - `SUPABASE_ANON_KEY`: Your Supabase anonymous key.
    - `OPENROUTER_API_KEY`: Required for AI features.

---

## Navigation

| Route | Description |
|-------|-------------|
| `/` | **Dashboard**: Overview and submit new applications. |
| `/jobs` | **Jobs**: Review jobs found by the automated scan. |
| `/applications` | **Applications**: Track all your ongoing and past applications. |

---

## Development

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run pages:build
```

---

## License

MIT