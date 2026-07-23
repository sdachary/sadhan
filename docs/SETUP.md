---
project: unnati
type: 
status: active
priority: medium
tags: [project/unnati]
---

# Local Setup Guide

Follow these steps to set up **Unnati** on your local machine.

## 1. Prerequisites

- **Node.js**: v20 or newer.
- **npm**: v10 or newer.
- **Supabase**: Self-hosted on India VM (`140.245.227.176`) — PostgreSQL 16 + PostgREST behind Nginx.
- **Better-Auth**: Auth server on oradb:4000 — replaces GoTrue. JWKS at `http://140.245.227.176:4000/api/auth/.well-known/jwks.json`.

## 2. Environment Setup

Create a `.env.local` file in the root:

```env
# Supabase (Required)
SUPABASE_URL=https://140.245.227.176/rest/v1
SUPABASE_ANON_KEY=your-anon-key

# Better-Auth (Required)
BETTER_AUTH_URL=http://140.245.227.176:4000/api/auth

# API Keys (Optional but recommended)
OPENROUTER_API_KEY=your-openrouter-key
GROQ_API_KEY=your-groq-key

# Application URL
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

## 3. Database Initialization

1.  Log in to your Supabase dashboard.
2.  Open the **SQL Editor**.
3.  Copy and paste the entire content of `schema.sql` from this repository.
4.  Run the query. This will create the `unnati` schema and all required tables.

### Schema Overview

| Table | Description |
|-------|-------------|
| `user_profiles` | User profiles and preferences |
| `applications` | Job applications and their status |
| `job_listings` | Jobs found from various portals |
| `application_documents` | Tailored resumes and cover letters |
| `approval_queue` | Jobs pending approval before applying |
| `portal_credentials` | Encrypted credentials for job portals |
| `activities` | Activity log for all actions |
| `notifications` | User notifications |
| `ai_cache` | Cached AI responses |

## 4. Portal Credential Setup

Add your job portal credentials to enable auto-applications:

1.  Go to **Settings** in the dashboard.
2.  Click **Add Credential** for the desired portal.
3.  Enter your username and password.
4.  Credentials are encrypted before storage.

Supported portals:
- LinkedIn
- Indeed
- Naukri
- Glassdoor
- Foundit

## 5. Local Installation

```bash
# Clone the repository
git clone https://github.com/your-username/unnati.git
cd unnati

# Install dependencies
npm install

# Run the development server
npm run dev
```

Your application should now be running at [http://localhost:3000](http://localhost:3000).

---

## API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/auth/login` | POST | Sign in via Better-Auth |
| `/api/auth/register` | POST | Sign up via Better-Auth |
| `/api/auth/forgot-password` | POST | Request password reset via Better-Auth |
| `/api/auth/reset-password` | POST | Reset password with token via Better-Auth |
| `/api/auth/` | GET | Get current user session |
| `/api/auth/` | POST | Sign out |
| `/api/jobs/scan` | POST | Trigger job scan |
| `/api/jobs/search` | GET | Search jobs |
| `/api/applications` | GET/POST | List/create applications |
| `/api/applications/[id]` | GET/PATCH/DELETE | Manage application |
| `/api/applications/[id]/approve` | POST | Approve for apply |
| `/api/applications/[id]/tailor` | POST | Generate tailored resume |
| `/api/credentials` | GET/POST | Manage portal credentials |
| `/api/credentials/[id]` | DELETE | Remove credential |

---

## Troubleshooting

- **Supabase Connectivity**: Ensure you added the `db: { schema: 'unnati' }` configuration if you manually initialize the client.
- **Edge Runtime Errors**: API routes use the Edge Runtime. Avoid using Node.js built-ins like `fs`, `path`, or `child_process` in `src/app/api`.
- **Credential Errors**: Make sure portal credentials are valid and not expired.