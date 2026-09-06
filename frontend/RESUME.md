# Resume notes — SPA rewrite (Paca #391)

State when paused 2026-08-21: scaffold + components + lib copied. NOT building yet.

## Done
- vite.config.js, package.json (react-router-dom in deps), index.html, tsconfig.json
- src/components/ — ported from Next (Header, dashboard/, jobs/, applications/, onboarding/ 8-step wizard, settings, providers/AuthProvider)
- src/_app_src/ — raw copies of all 17 Next pages as porting reference
- src/lib/ — copied wholesale from Next src/lib

## TODO (in order)
1. Strip server-only libs from src/lib: career-ops/*, jobs/* (aggregators hold API keys), security/credential-vault.ts, paca-sync.ts, dpdp/* — SPA must only keep client-safe helpers (auth/auth.ts getAuthUser is server-side too; keep only db/supabase.ts getAuthHeader + config/env.ts client parts)
2. Write app entry: src/main.jsx (BrowserRouter), src/App.jsx (Routes for all 17 paths), RequireAuth guard (localStorage sadhan_token → /login?next=)
3. Port pages from _app_src → src/pages/: swap next/link→Link, useRouter→useNavigate, "use client" lines removed, convert applications/page.tsx (was server component)
4. Copy _app_src/globals.css → src/index.css (Tailwind v4 @theme tokens); import in main
5. functions/[[path]].js — EMPTY, write it: copy sampada/frontend/functions/[[path]].js, adapt: /api/* → http://sadhan.140.245.227.176.nip.io/api/*, /auth/v2/* → http://acharylab.140.245.227.176.nip.io/api/auth/*, APP_NAME='sadhan'
6. npm install && npm run build — fix until clean
7. Verify dev proxy GET /api/health returns JSON
8. Commit + push; opencode deploys dist/ to CF Pages project 'sadhan' (project already exists, placeholder live at sadhan.pages.dev; deploy via wrangler pages deploy or API direct upload)

## Gotchas
- omniroute auto/best-coding now 401s (DeepSeek free promo ended). Working alternates to try: aug/sonnet4.6, tllm/CLAUDE_4_6_SONNET, ddgw/claude-haiku-4-5. Test before relaunching claude -p.
- VM Next app stays untouched as API backend — do not delete src/ at repo root.
- CF Pages project 'sadhan' name reserved (placeholder deployed).
