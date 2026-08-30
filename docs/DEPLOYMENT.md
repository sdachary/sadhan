---
project: unnati
type: 
status: active
priority: medium
tags: [project/unnati]
---

# Deployment Guide

Deploying **Unnati** to Cloudflare Pages is the recommended way to host the platform.

## 1. Cloudflare Pages Setup

1.  Log in to the **Cloudflare Dashboard**.
2.  Navigate to **Workers & Pages** > **Create application** > **Pages** > **Connect to Git**.
3.  Select your repository and choose **Next.js** as the framework preset.
4.  Configure the build settings:
    - **Framework preset**: `Next.js`
    - **Build command**: `npm run build`
    - **Build output directory**: `.vercel/output/static`

## 2. Environment Variables

Go to **Settings** > **Environment variables** for your Pages project and add:

| Variable | Description |
|----------|-------------|
| `SUPABASE_URL` | Your Supabase Project URL |
| `SUPABASE_ANON_KEY` | Your Supabase Anon Key |
| `OPENROUTER_API_KEY` | (Optional) For AI features |
| `NEXT_PUBLIC_APP_URL` | `https://your-project.pages.dev` |

## 3. Compatibility Date

Ensure your **Compatibility Date** is set to at least `2024-04-01` in **Settings** > **Functions** > **Compatibility Flags** to support current Edge features.

## 4. Verification

After deployment, visit:
`https://your-project.pages.dev/api/health`

It should return:
```json
{"status":"ok","timestamp":"..."}
```

---

## 🛠️ Automated Deployments

> ⚠️ Obsolete — superseded. The frontend is a Vite SPA, no longer built with `next-on-pages`. Cloudflare Pages deploy path now = git-connected auto-build (`root_dir: frontend`, build `npm ci && npm run build`, output `dist`); see the rewrite below. `.vercel/output/static` is not used.

## Self-hosted Node Server (oradb)

For API route functionality, run on the data VM (port 4002, systemd):

1. `npm run build` locally
2. rsync source + .next to oradb:/opt/unnati
3. `npm install --legacy-peer-deps --omit=dev` on oradb
4. Create `.env.local` with SUPABASE_URL=http://127.0.0.1 (port 80 via Nginx, NOT direct PostgREST :3000 — supabase-js appends /rest/v1/ which only Nginx can rewrite), anon JWT, and PACA_API_KEY
5. Enable systemd service: `sudo systemctl enable --now unnati`
6. Access at `http://140.245.227.176:4002` (full-featured, all routes)

### Auto-evaluate Pipeline

Career-ops daily scan (oradb systemd timer, 00:30 UTC) runs 3 steps:
1. `node scan.mjs` — scrape tracked portals
2. `node scripts/sync-to-unnati.mjs` — upsert new jobs to PG
3. `node scripts/evaluate-jobs.mjs` — keyword-score new jobs (eval_score)

Jobs appear on the dashboard sorted by `eval_score`. Click "Apply" to save to applications table (creates a Paca Kanban task automatically) and open the job URL.

### Schema Additions (2026-07-20)
- `unnati.job_listings` added columns: `eval_score (int)`, `eval_data (jsonb)`, `eval_at (timestamptz)`
- `unnati.applications.user_id` made nullable (single-user system)
