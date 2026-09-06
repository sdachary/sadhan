# Task: Sadhan SPA rewrite (Paca #391)

Rewrite the sadhan frontend as a static Vite+React SPA so it can deploy to Cloudflare Pages (`sadhan.pages.dev`). The existing Next.js app STAYS on the VM as the pure API backend — do not modify anything outside `frontend/` except this file list: `frontend/**`, `.gitignore` (add frontend/node_modules, frontend/dist).

## Reference pattern (copy this architecture)

Study `/home/deepak/Work/sampada/frontend/` first:
- `vite.config.js` — Vite + @vitejs/plugin-react, dev proxy `/api` → localhost backend
- `functions/[[path]].js` — CF Pages Functions same-origin proxy. For sadhan adapt:
  - `/api/*` → `http://sadhan.140.245.227.176.nip.io/api/*` (Next API routes on VM :4002 behind nginx)
  - `/auth/v2/*` → `http://acharylab.140.245.227.176.nip.io/api/auth/*` (shared BetterAuth; browser path `/auth/v2` is SPA-convenience, proxied to canonical `/api/auth` upstream)
  - APP_NAME constant = `'sadhan'`
  - Keep sampada's security headers, OPTIONS preflight handling, Set-Cookie forwarding

## Source material

Port from `/home/deepak/Work/sadhan/src/` (Next.js App Router):
- 17 routes: `/`, `/login`, `/register`, `/reset-password`, `/dashboard`, `/jobs`, `/jobs/[id]`, `/applications`, `/apply`, `/cv`, `/onboarding`, `/learning-plans`, `/learning-plans/[id]`, `/settings`, `/guide`, `/privacy`, `/terms`, `/security`
- Shared components in `src/components/` (Header, providers/AuthProvider, dashboard/, jobs/, applications/, settings/, etc.)
- lib: `src/lib/db/supabase.ts` (getAuthHeader — cookie + localStorage `sadhan_token`), `src/lib/config/env.ts`, any api helpers
- Styling: Tailwind v4 (`@import "tailwindcss"` + `@theme inline` CSS vars in globals.css). Copy globals.css verbatim into the SPA. Icons: lucide-react.

## Mechanical swaps

- `next/link` → `react-router-dom` `<Link>` / `<NavLink>`
- `useRouter().push/replace/back` → `useNavigate()`; `usePathname()` → `useLocation()`
- `next/image` → plain `<img>`
- `next/navigation` redirect guards → client-side `<RequireAuth>` wrapper: check localStorage `sadhan_token`, else `<Navigate to="/login?next=..." replace>`. Public routes: `/`, `/login`, `/register`, `/reset-password`, `/privacy`, `/terms`, `/security`, `/guide`
- Router: `BrowserRouter` + `Routes`; add `_redirects` file (`/* /index.html 200`) for SPA fallback? NO — CF Pages handles SPA fallback automatically when no function matches; but since we have catch-all function, make `functions/[[path]].js` pass through non-API paths untouched (sampada does this — check its logic).
- Server components (`applications/page.tsx` is one; privacy/terms/security/guide are static) → convert to client components fetching via `/api/*` or plain JSX

## Rules

- Reuse existing page/component code as much as possible — this is a port, not a redesign. Keep all classNames, copy, logic identical.
- All fetches already use relative `/api/...` paths — they keep working through the CF Functions proxy unchanged.
- Do NOT touch: `src/` (Next app), `package.json` root, `next.config.mjs`, any config outside `frontend/`. The Next app remains the deployed API backend.
- Do NOT deploy to Cloudflare — opencode handles deployment after review.
- Do NOT touch Paca, wiki, or any git remotes other than origin of sadhan repo.
- No new heavy deps. Allowed: react, react-dom, react-router-dom, lucide-react, zod, vite, @vitejs/plugin-react, tailwindcss@4, @tailwindcss/vite, typescript optional (plain JSX fine).

## Verify before finishing

1. `cd frontend && npm install && npm run build` — zero errors
2. `npm run preview` (or vite dev) + curl through the dev proxy: `GET /api/health` returns JSON 200 (proxies to VM)
3. Spot-check: index.html loads, JS bundle references built assets
4. Commit everything in `frontend/` (+ .gitignore additions) with message: `feat: static SPA frontend for CF Pages (sampada pattern)` and push to main

## Report back

Files created, LOC ported vs new, build output summary, verification results, anything you had to deviate on.
