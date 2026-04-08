# Deployment Guide

## Cloudflare Pages

1. Connect your GitHub repository to Cloudflare Pages
2. Set build command: `npm run build`
3. Set output directory: `.vercel/output/static`
4. Add environment variables in Settings:
   - `SUPABASE_URL`
   - `SUPABASE_ANON_KEY`
   - `NEXT_PUBLIC_APP_URL`

## Verify Deployment

```bash
# Health check
curl https://unnati-70z.pages.dev/api/health

# Should return: {"status":"ok",...}
```