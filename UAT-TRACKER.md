# Sadhan UAT Tracker

Last updated: 2026-09-06

---

## Status Legend

- [x] Fixed
- [ ] Open
- [-] Not an issue / Won't fix

---

## CRITICAL

- [x] **C1** `/api/jobs/listings` — no auth, exposes all job listings publicly
  - Fixed: Added `requireAuth` + `user_id` filter
  - File: `src/app/api/jobs/listings/route.ts`

- [x] **C2** `StatsCards` fetches ALL applications (`limit=1000`) just to count stats
  - Fixed: Created `/api/stats` endpoint with server-side aggregation
  - Files: `src/app/api/stats/route.ts` (new), `src/components/dashboard/StatsCards.tsx`

- [x] **C3** N+1 query in `saveJobsToDatabase` — one DB call per job in a loop
  - Fixed: Batch fetch existing hashes + parallel updates + single batch insert
  - File: `src/app/api/jobs/refresh/route.ts`

---

## HIGH

- [x] **H1** Token stored in localStorage (accessible to XSS)
  - Fixed: Migrated to HttpOnly cookie (`sadhan_token`, httpOnly=true) + non-HttpOnly indicator cookie (`sadhan_user`, base64 JSON). Removed all localStorage token reads. Login/register set cookies via `setAuthCookies`; AuthProvider reads `sadhan_user` cookie.
  - Files: `src/lib/auth/cookies.ts` (new), `src/app/api/auth/login/route.ts`, `src/app/api/auth/register/route.ts`, `src/app/api/auth/route.ts`, `src/app/login/page.tsx`, `src/app/register/page.tsx`, `src/components/providers/AuthProvider.tsx`, `src/lib/db/supabase.ts`

- [x] **H2** `/api/jobs/search` — no auth, bots can exhaust upstream API quotas
  - Fixed: Added `requireAuth`
  - File: `src/app/api/jobs/search/route.ts`

- [-] **H3** SSRF on `/api/evaluate` — `jobUrl` accepted without URL validation
  - Not an issue: `jobUrl` is only embedded in AI prompt text, never fetched server-side
  - File: `src/app/api/evaluate/route.ts`

- [x] **H4** Duplicate `/api/profile` calls — up to 5x per dashboard load
  - Fixed: `QuickActions`, `DashboardLayout`, `page.tsx` now use `useAuth()` context
  - Files: `src/components/dashboard/QuickActions.tsx`, `src/components/layout/DashboardLayout.tsx`, `src/app/page.tsx`, `src/components/providers/AuthProvider.tsx`

- [x] **H5** Rate limiting is in-memory only — resets on cold start, not shared across instances
  - Fixed: Added Redis-backed rate limiting to API routes — fixed-window `INCR` + `EXPIRE`. Originally ioredis against oradb's local Redis (Node runtime only); migrated 2026-12-02 to **Upstash Redis over REST** (`fetch`, no TCP client) so the same limiter works on the CF Pages deployment too. Fail-open if Upstash is unreachable. Edge middleware keeps its in-memory limiter as a coarse first line.
  - Files: `src/lib/rates/redis-rate-limit.ts` (new), `src/app/api/auth/login/route.ts`, `src/app/api/auth/register/route.ts`, `src/app/api/evaluate/route.ts`, `src/app/api/apply/route.ts`, `src/app/api/jobs/search/route.ts`, `.env.example`

- [x] **H6** Entire homepage is `"use client"` — blank shell until JS hydrates, bad for SEO
  - Fixed: Extracted auth-dependent dashboard into `HomeDashboard` client component; `page.tsx` is now a server component with static marketing HTML (SSG at build time). Marketing content is instantly visible and indexable.
  - Files: `src/app/page.tsx`, `src/components/home/HomeDashboard.tsx` (new)

- [x] **H7** No page-level code splitting (zero `next/dynamic` in components)
  - Fixed: Lazy-loaded KanbanBoard (React.lazy + Suspense); OnboardingWizard steps lazy-loaded
  - Files: `src/app/applications/page.tsx`, `src/components/onboarding/OnboardingWizard.tsx`

- [x] **H8** No client-side data caching (no SWR/React Query) — every navigation re-fetches
  - Fixed: Added SWR with `useFetch` wrapper hook. Refactored StatsCards, RecommendedJobs, and PendingApprovals to use SWR with 5s deduplication, auto-revalidation on focus/reconnect.
  - Files: `src/lib/hooks/use-fetch.ts` (new), `src/components/dashboard/StatsCards.tsx`, `src/components/dashboard/RecommendedJobs.tsx`, `src/components/dashboard/PendingApprovals.tsx`
  - All component fetch calls

- [x] **H9** All pages render as empty shells (client-only) with no SSR/SSG
  - Fixed: Homepage is now SSG (static marketing HTML). Public pages (/privacy, /terms, /security, /guide) are already server components. Auth-required pages (/dashboard, /jobs, etc.) remain dynamic — they depend on user session and cannot be statically generated.
  - Files: `src/app/page.tsx`, `src/components/home/HomeDashboard.tsx`

- [x] **H10** Apply route sequential awaits — AI calls + DB ops not parallelized
  - Fixed: Parallelized evaluation+profile fetch and resume-tailoring+cover-letter generation with Promise.all
  - File: `src/app/api/apply/route.ts`

---

## MEDIUM

- [x] **M1** Weak password policy — min 6 chars, no complexity
  - Fixed: Min 8 chars, requires uppercase + number
  - Files: `src/app/register/page.tsx`, `src/app/reset-password/page.tsx`

- [x] **M2** No email verification at registration
  - Fixed: Register now issues verification email; created `/verify-email` page; endpoint existed
  - Files: `src/app/api/auth/register/route.ts`, `src/app/verify-email/page.tsx` (new)

- [x] **M3** CSP allows `unsafe-inline` + `unsafe-eval` for scripts
  - Fixed: Removed `unsafe-eval`. `unsafe-inline` retained (required by Next.js hydration).
  - File: `next.config.mjs`

- [x] **M4** Error messages leak internals (`error.message` returned to clients)
  - Fixed: Replaced `error.message` with generic messages across ~55 API routes
  - Files: `src/app/api/evaluate/route.ts`, `src/app/api/scan/report/route.ts`, `src/app/api/scan/claim/route.ts`, `src/app/api/profile/enrich/route.ts`, others

- [x] **M5** No CSRF token on POST/PATCH/DELETE mutations
  - Not an issue: cookie is SameSite=Lax (excluded from cross-site POSTs) + mutations require JSON content-type (CORS preflight blocks cross-origin)
  - Files: `src/app/api/auth/login/route.ts`, `src/app/api/auth/register/route.ts`

- [x] **M6** Middleware only checks cookie existence, not validity/expiry
  - Fixed: Added JWT payload decode + `exp` check + malformed token handling
  - File: `src/middleware.ts`

- [x] **M7** `images: { unoptimized: true }` disables all Next.js image optimization
  - Fixed: Removed dead config (app doesn't use `next/image`)
  - File: `next.config.mjs`

- [x] **M8** AI provider fallback waits full 30s timeout before trying next provider
  - Fixed: Reduced timeout from 30s to 15s
  - File: `src/lib/ai/orchestrator.ts`

- [x] **M9** OnboardingWizard eagerly imports all 8 steps
  - Fixed: Converted to `React.lazy()` with `Suspense` boundary
  - File: `src/components/onboarding/OnboardingWizard.tsx`

- [x] **M10** Google Fonts may not cache reliably in standalone mode
  - Not an issue: `next/font/google` with `display: "swap"` self-hosts fonts in standalone builds
  - File: `src/app/layout.tsx`

---

## LOW

- [x] **L1** No cookie consent banner (DPDPA)
  - Fixed: Created CookieBanner component with accept/decline, persisted to localStorage
  - Files: `src/components/CookieBanner.tsx` (new), `src/app/layout.tsx`

- [x] **L2** Profile + Settings menu both link to `/onboarding`
  - Fixed: Settings link now points to `/settings`
  - File: `src/components/Header.tsx`

- [x] **L3** No skeleton loading for individual dashboard widgets
  - Fixed: Added skeleton for Recent Scans list
  - File: `src/app/dashboard/page.tsx`

- [x] **L4** No retry logic for failed API calls (no SWR/backoff)
  - Fixed: Created `fetchWithRetry` utility, applied to StatsCards and Dashboard
  - Files: `src/lib/fetch.ts` (new), `src/components/dashboard/StatsCards.tsx`, `src/app/dashboard/page.tsx`

- [x] **L5** No optimistic updates for application status changes
  - Already implemented in applications page (lines 48-60)
  - File: `src/app/applications/page.tsx`

- [x] **L6** Unused `STATUS_ICONS` constant in StatsCards
  - Fixed: Removed unused constant
  - File: `src/components/dashboard/StatsCards.tsx`

- [x] **L7** `DashboardLayout` duplicates header/sidebar from main layout
  - Fixed: Removed duplicate header, migrated hardcoded colors to design tokens, simplified component
  - File: `src/components/layout/DashboardLayout.tsx`

- [x] **L8** Hardcoded color classes bypass design system (dark mode broken in some components)
  - Fixed: Migrated dashboard page and DashboardLayout to design tokens (bg-muted, text-muted-foreground, etc.)
  - Files: `src/app/dashboard/page.tsx`, `src/components/layout/DashboardLayout.tsx`, `src/components/dashboard/StatsCards.tsx`

- [x] **L9** `zod` and `jose` may be unused dependencies
  - Fixed: Removed both packages (no imports found)
  - File: `package.json`

- [x] **L10** Footer links prefetch unnecessarily
  - Fixed: Added `prefetch={false}` to footer navigation links
  - File: `src/app/layout.tsx`

---

## NOT AN ISSUE

- [x] **N1** SSRF on `/api/evaluate` — `jobUrl` is prompt text only, never fetched
- [x] **N2** Dashboard button visible to unauth users — fixed in prior session (Header.tsx)
