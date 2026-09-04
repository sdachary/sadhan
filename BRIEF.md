# Sadhan Security Hardening (ACHA-164) — SHIP-BLOCKER

## Context
Sadhan is a multi-tenant career platform (Vite+React SPA + Next.js API + Supabase).
The BYOK/BYOC infrastructure is built but security hardening is the blocker before public signup.

## Tasks (Priority Order)

### 1. Fix RLS Bypass Vulnerabilities
- Check all Supabase RLS policies on `sadhan` schema tables
- Ensure every table has user-scoped RLS policies
- Test with cross-tenant queries to verify isolation
- Tables to check: user_ai_settings, compute_runners, scan_jobs, consent_records, resumes, applications, job_matches

### 2. Fix IDOR (Insecure Direct Object Reference)
- Audit all API routes that take user IDs or resource IDs as params
- Ensure each route verifies the authenticated user owns the resource
- Check: /api/settings/ai, /api/compute/runners, /api/scan/*, /api/resumes/*

### 3. Fix Unauthenticated Write Endpoints
- Audit all POST/PATCH/DELETE routes for auth middleware
- Ensure every write endpoint requires valid session token
- Check: /api/scan/report (runner auth), /api/settings/ai (user auth)

### 4. Fix Public Resume Bucket
- Check Supabase storage bucket for resumes
- Ensure bucket has proper RLS or auth requirements
- Resume files should only be accessible by the owning user

### 5. Fix Vault Default Key
- Check CREDENTIAL_VAULT_KEY env var default
- If it defaults to 'default-vault-key-change-in-production', make the app refuse to start without a real key
- Check: src/lib/security/credential-vault.ts

### 6. Deploy Proxy (if needed)
- Check if frontend/functions/[[path]].js exists for CF Pages proxy
- Ensure sadhan.pages.dev/api/* routes to the Next.js API on oradb:4002

## Constraints
- No code comments unless prefixed `// ponytail:`
- Run existing tests after changes
- Do NOT commit — just make changes and verify they work
- Report back what was fixed and what still needs attention
