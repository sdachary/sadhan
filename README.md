# Unnati 🚀

AI-powered career acceleration platform with automated job search and smart application tracking.

---

## Quick Start

1. **Supabase**: Create a project and run the schema fix SQL
2. **Cloudflare Pages**: Connect GitHub repo, set build to `npm run build`
3. **Environment**: Add Supabase URL and anon key in Cloudflare dashboard

## Pages

| Route | Description |
|-------|-------------|
| `/` | Main dashboard - apply to jobs |
| `/jobs` | Jobs found by AI (status: FOUND) |
| `/applications` | Your applications (status: APPLIED+) |

## Tech Stack

- **Frontend**: Next.js 15, React, Tailwind CSS
- **Backend**: Cloudflare Workers (Edge Runtime)
- **Database**: Supabase (PostgreSQL)

## License

MIT