# Unnati V2 🚀

AI-powered career acceleration platform with automated job search, smart applications, and intelligent resume optimization.

---

## Project Overview

Unnati V2 is a fully serverless job hunting automation platform built with:

- **Frontend**: Next.js 15, React, Tailwind CSS
- **Backend**: Cloudflare Workers, Edge Runtime
- **Database**: Supabase (PostgreSQL)
- **Storage**: Supabase Storage
- **AI**: Cloudflare Workers AI, Groq, OpenRouter
- **Job Search**: Adzuna API

**Zero local dependencies** - runs entirely in the cloud.

---

## Quick Start Checklist

- [ ] Create a [Cloudflare](https://cloudflare.com) account
- [ ] Create a [Supabase](https://supabase.com) project
- [ ] Get API keys:
  - [Groq](https://console.groq.com) - AI processing
  - [OpenRouter](https://openrouter.ai) - AI fallback
  - [Adzuna](https://developer.adzuna.com) - Job search API

---

## Installation & Setup

### 1. Clone the repository

```bash
git clone https://github.com/your-username/unnati.git
cd unnati
```

### 2. Configure environment variables

Create a `.dev.vars` file in the project root:

```env
SUPABASE_URL=your_supabase_url
SUPABASE_ANON_KEY=your_supabase_anon_key
GROQ_API_KEY=your_groq_api_key
OPENROUTER_API_KEY=your_openrouter_api_key
ADZUNA_APP_ID=your_adzuna_app_id
ADZUNA_APP_KEY=your_adzuna_app_key
```

### 3. Database setup

Run the migration in Supabase SQL editor to create required tables:

- `user_profiles` - User preferences and settings
- `applications` - Job application tracking
- `notifications` - User notifications
- `ai_cache` - Cached AI responses

---

## API Routes Documentation

### Profile
- `GET /api/profile` - Fetch user profile
- `POST /api/profile` - Create/update profile

### Applications
- `GET /api/applications` - List all applications
- `POST /api/applications` - Create new application
- `DELETE /api/applications` - Remove application

### Notifications
- `GET /api/notifications` - Fetch notifications
- `POST /api/notifications` - Create notification
- `PUT /api/notifications/read` - Mark as read

### Jobs
- `POST /api/jobs/search` - Search jobs via Adzuna
- `POST /api/jobs/refine` - AI refine job recommendations

### Resume
- `POST /api/resume/upload` - Upload resume to storage

### AI
- `POST /api/career-ops` - Career operations AI
- `GET /api/ai-cache` - Get cached AI responses
- `POST /api/ai-cache` - Store AI response
- `DELETE /api/ai-cache` - Clear cache

### Hunt
- `POST /api/hunt/toggle` - Toggle auto-hunt mode

---

## Deployment Guide

### Cloudflare Pages Setup

1. **Connect Repository**
   - Go to [Cloudflare Pages](https://dash.cloudflare.com)
   - Click "Connect to Git" and select your repository

2. **Build Settings**
   - Framework Preset: `Next.js`
   - Build Command: `npm run pages:build`
   - Output Directory: `.vercel/output/static`
   - Compatibility Flag: `nodejs_compat`

3. **Environment Variables**
   Add all required variables in the Cloudflare dashboard Settings tab.

### Deploy

```bash
npm run deploy
```

---

## Project Structure

```
unnati/
├── src/
│   ├── app/                    # Next.js app router
│   │   ├── api/               # API routes
│   │   │   ├── profile/       # Profile endpoints
│   │   │   ├── applications/  # Application tracking
│   │   │   ├── notifications/  # Notifications
│   │   │   ├── jobs/          # Job search
│   │   │   ├── resume/        # Resume upload
│   │   │   ├── ai/            # AI operations
│   │   │   ├── career-ops/    # Career automation
│   │   │   └── hunt/          # Hunt toggle
│   │   ├── profile/           # Profile page
│   │   ├── applications/      # Applications page
│   │   ├── hunt/              # Hunt dashboard
│   │   └── layout.tsx         # Root layout
│   ├── components/            # React components
│   │   ├── ui/                # UI primitives
│   │   └── ...                # Feature components
│   ├── lib/                   # Utilities
│   │   ├── supabase.ts        # Supabase client
│   │   └── utils.ts           # Helper functions
│   └── styles/                # Global styles
├── public/                    # Static assets
├── Dockerfile                 # Container config
├── package.json               # Dependencies
├── next.config.ts             # Next.js config
├── tailwind.config.ts        # Tailwind config
└── wrangler.toml              # Cloudflare config
```

---

## Tech Stack

| Category | Technology |
|----------|-------------|
| Frontend | Next.js 15, React 18, Tailwind CSS |
| Backend | Cloudflare Workers, Edge Runtime |
| Database | Supabase (PostgreSQL) |
| Storage | Supabase Storage |
| AI | Workers AI, Groq, OpenRouter |
| Job Data | Adzuna API |

---

## License

MIT - Built with ❤️ by The Unnati Team