# Unnati

> Career acceleration platform — resumes, job aggregation, AI career ops.

## Stack

| Layer | Technology |
|-------|-----------|
| Runtime | Node.js (Cloudflare Edge) |
| Framework | Next.js 16 |
| Database | Supabase (self-hosted PG 16, India VM) |
| Auth | GoTrue (self-hosted, India VM) |
| Deploy | Cloudflare Pages (`@cloudflare/next-on-pages`) |

## Quick Start

```bash
cp .env.example .env
npm install
npm run dev
```

## Commands

| Command | Action |
|---------|--------|
| `npm test` | Run tests (vitest) |
| `npm run build` | Build for production |
| `npm run lint` | Check code style |
| `npm run dev` | Start dev server |

## Env Vars

See `.env.example` for all required variables.
