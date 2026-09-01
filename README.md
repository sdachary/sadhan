# Sadhan

> Career acceleration platform — resumes, job aggregation, AI career ops.

## Stack

| Layer | Technology |
|-------|-----------|
| Runtime | Node.js (oradb VM) |
| Framework | Next.js 15 |
| Database | Supabase (self-hosted PG 16, India VM) |
| Auth | Better-Auth (oradb:4000) |
| Deploy | SPA on sadhan.pages.dev (CF Pages); API on oradb :4002 |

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

## License

This project is licensed under the Apache License 2.0 — see the [LICENSE](LICENSE) file for details.
