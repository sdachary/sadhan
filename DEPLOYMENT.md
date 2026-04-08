# Deployment Guide

## Prerequisites

- Supabase account with project created
- Cloudflare account
- API keys (see `.env.example`)

### Required API Keys

| Service | Keys Required |
|---------|---------------|
| Supabase | `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` |
| Cloudflare R2 | `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET_NAME` |
| AI Providers | `GROQ_API_KEY`, `OPENROUTER_API_KEY`, `WORKERS_AI_ACCOUNT_ID`, `WORKERS_AI_API_TOKEN` |
| Job APIs | `ADZUNA_APP_ID`, `ADZUNA_APP_KEY`, `SERPAPI_KEY` |
| Cloudflare | `CLOUDFLARE_ACCOUNT_ID`, `CLOUDFLARE_API_TOKEN` |

## Steps

### 1. Fork/Clone Repository

```bash
git clone https://github.com/your-org/unnati.git
cd unnati
```

### 2. Set Environment Variables

Copy `.env.example` to `.env.local` and fill in your values:

```bash
cp .env.example .env.local
```

### 3. Set Up Supabase

1. Create a new Supabase project
2. Run migrations in `/prisma` folder
3. Set up RLS policies for tables

### 4. Deploy to Cloudflare Pages

1. Connect your repository to Cloudflare Pages
2. Set build command: `npm run build`
3. Set output directory: `.next`
4. Add environment variables in Cloudflare dashboard

### 5. Deploy

Click "Deploy" in Cloudflare Pages dashboard.

## Post-Deploy

### Verify Health Endpoint

```bash
curl https://your-domain.com/api/health
```

Expected response:
```json
{
  "status": "ok",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "version": "1.0.0"
}
```

### Test API Routes

```bash
# Test database connection
curl https://your-domain.com/api/debug/db

# Test job search
curl https://your-domain.com/api/jobs/search?query=developer&limit=5
```

### Configure Custom Domain

1. Go to Cloudflare Pages dashboard
2. Select your project
3. Go to "Custom domains"
4. Add your domain
5. Update DNS records as instructed

## Troubleshooting

- **Build fails**: Check Node.js version (18+) and dependencies
- **API errors**: Verify environment variables are set correctly
- **Database errors**: Check Supabase connection and RLS policies
- **AI not working**: Verify API keys have sufficient quota
