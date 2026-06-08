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

Every push to your main branch will now automatically trigger a new deployment. To test locally before pushing, use:
```bash
npm run pages:build
```
This will generate the Cloudflare-compatible output in `.vercel/output/static`.
