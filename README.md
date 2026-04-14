# Unnati 🚀

**Unnati** is an AI-powered career acceleration platform designed to automate the tedious parts of the job hunt while giving you smart, organized tools to manage your applications.

---

## ✨ Features

- **Automated Job Discovery**: Integrated with AI to find jobs that match your profile.
- **Smart Tracking**: Manage applications through their entire lifecycle: `FOUND` → `APPLIED` → `VIEWED` → `INTERVIEW` → `OFFER` → `REJECTED`.
- **AI-Powered Analysis**: Analyze your resume to find technical and soft skills, and get suggestions for relevant roles.
- **Career-Ops Integration**: Built-in compatibility with the `career-ops` CLI for advanced job board automation.

---

## 🛠️ Tech Stack

- **Frontend**: Next.js 15 (App Router, Edge Runtime)
- **Styling**: Tailwind CSS v4 (Vanilla-first approach)
- **Backend**: Cloudflare Pages (Serverless)
- **Database**: Supabase (PostgreSQL with RLS)
- **Fonts**: Playfair Display, Source Serif 4, JetBrains Mono

---

## 🚦 Quick Start

1.  **Database**: Create a project on [Supabase](https://supabase.com). Run the contents of `schema.sql` in the SQL Editor to set up the `unnati` schema and tables.
2.  **Deployment**: Connect your GitHub repo to **Cloudflare Pages**.
3.  **Config**: Set the following environment variables in the Cloudflare dashboard:
    *   `SUPABASE_URL`: Your Supabase project URL.
    *   `SUPABASE_ANON_KEY`: Your Supabase anonymous key.
    *   `OPENROUTER_API_KEY`: Required for AI resume analysis.

---

## 📖 Navigation

| Route | Description |
|-------|-------------|
| `/` | **Dashboard**: Submit new applications and monitor hunt progress. |
| `/jobs` | **Hunt Results**: Review jobs found by the automated scan. |
| `/applications` | **Tracking**: Comprehensive view of all your ongoing and past applications. |

---

## 🚧 Development

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production (Cloudflare optimized)
npm run pages:build
```

---

## 📜 License

MIT
