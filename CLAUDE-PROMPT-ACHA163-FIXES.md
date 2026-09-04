# Claude: Two fixes before continuing secrets standardization

> **Task tracking**: Notion (not Paca). Database: "ACHA Tasks". See `wiki/CLAUDE-NOTION-WORKFLOW.md` for workflow.

## Fix 1: Middleware — add /api/scan to public API

File: `src/middleware.ts` line 6

Change:
```ts
const PUBLIC_API = ['/api/auth', '/api/health'];
```
To:
```ts
const PUBLIC_API = ['/api/auth', '/api/health', '/api/scan'];
```

Reason: The scan worker authenticates via `Authorization: Bearer <token>` header, not a browser cookie. Without this, the middleware redirects all `/api/scan/*` to `/login`, breaking the worker. The actual auth check (token hash verification) happens inside each scan route handler.

## Fix 2: Schema drift — all `user_id` columns + `user_profiles.id` are UUID but Better-Auth IDs are text

**Root cause:** Better-Auth stores user IDs as text (e.g. `lT8ciUUwf7VO8t2Tc3YaHDtLW8Dco3hg` — base64url, NOT a UUID). But every `user_id` column in sadhan schema is UUID type, and `user_profiles.id` is UUID too. Every `.eq('id', user.id)` or `.eq('user_id', user.id)` query fails at the PostgREST level.

**Affected columns (all in schema `sadhan`):**

| Table | Column | Type → Change to |
|-------|--------|-----------------|
| user_profiles | id | UUID → TEXT (drop default gen_random_uuid()) |
| activities | user_id | UUID → TEXT |
| ai_cache | user_id | UUID → TEXT |
| applications | user_id | UUID → TEXT |
| approval_queue | user_id | UUID → TEXT |
| compute_runners | user_id | UUID → TEXT |
| consent_records | user_id | UUID → TEXT |
| job_listings | user_id | UUID → TEXT |
| learning_plans | user_id | UUID → TEXT |
| notifications | user_id | UUID → TEXT |
| portal_credentials | user_id | UUID → TEXT |
| scan_jobs | user_id | UUID → TEXT |
| user_ai_settings | user_id | UUID → TEXT |
| verification_tokens | user_id | UUID → TEXT |

**Note:** `id` PK columns (e.g. `activities.id`, `applications.id`) stay as UUID — the app generates them. Only `user_id` FK columns and `user_profiles.id` need changing.

**Fix:** Run this migration on oradb (`postgres` DB, schema `sadhan`):

```sql
-- Fix schema drift: Better-Auth IDs are text, not UUID
-- Run against: postgres DB on oradb (127.0.0.1:5432)

-- user_profiles.id: UUID → TEXT (remove default first)
ALTER TABLE sadhan.user_profiles ALTER COLUMN id DROP DEFAULT;
ALTER TABLE sadhan.user_profiles ALTER COLUMN id TYPE text USING id::text;

-- All user_id columns: UUID → TEXT
ALTER TABLE sadhan.activities ALTER COLUMN user_id TYPE text USING user_id::text;
ALTER TABLE sadhan.ai_cache ALTER COLUMN user_id TYPE text USING user_id::text;
ALTER TABLE sadhan.applications ALTER COLUMN user_id TYPE text USING user_id::text;
ALTER TABLE sadhan.approval_queue ALTER COLUMN user_id TYPE text USING user_id::text;
ALTER TABLE sadhan.compute_runners ALTER COLUMN user_id TYPE text USING user_id::text;
ALTER TABLE sadhan.consent_records ALTER COLUMN user_id TYPE text USING user_id::text;
ALTER TABLE sadhan.job_listings ALTER COLUMN user_id TYPE text USING user_id::text;
ALTER TABLE sadhan.learning_plans ALTER COLUMN user_id TYPE text USING user_id::text;
ALTER TABLE sadhan.notifications ALTER COLUMN user_id TYPE text USING user_id::text;
ALTER TABLE sadhan.portal_credentials ALTER COLUMN user_id TYPE text USING user_id::text;
ALTER TABLE sadhan.scan_jobs ALTER COLUMN user_id TYPE text USING user_id::text;
ALTER TABLE sadhan.user_ai_settings ALTER COLUMN user_id TYPE text USING user_id::text;
ALTER TABLE sadhan.verification_tokens ALTER COLUMN user_id TYPE text USING user_id::text;

-- Verify: no UUID user_id columns remain
SELECT table_name, column_name, data_type
FROM information_schema.columns
WHERE table_schema='sadhan' AND column_name IN ('user_id', 'id')
  AND data_type='uuid';
-- Should return 0 rows (only PK id columns should stay UUID)
```

After running the migration, verify:
- `curl -s -X POST http://127.0.0.1:4002/api/scan/claim -H 'Authorization: Bearer rfpjAo4v5C7r_DhHPE-ypXkGeJPlf81R' -H 'Content-Type: application/json' -d '{}'`
- Should return `{"success":true,"job":null}`

Then continue the secrets standardization work.
