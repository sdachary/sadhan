# ACHA-167: DPDP Compliance & Documentation

## Context
Sadhan is a multi-tenant career platform operating in India. DPDP (Digital Personal Data Protection Act) compliance requires clear documentation of data flows, user consent, and data fiduciary responsibilities.

## Task
Create/update documentation for DPDP compliance:

1. Create or update PRIVACY.md in the repo root with:
   - What data is collected (resumes, job applications, AI keys, compute runner data)
   - How data is stored (Supabase PG on India VM, encrypted AI keys)
   - How AI keys are handled (AES-256-GCM encrypted, user-scoped, never exposed to platform)
   - How compute runners work (user's own machine, platform only orchestrates)
   - User rights (access, deletion, portability)
   - Data retention policy
   - Contact information

2. Check if consent_records table and requireConsent() gate exist and are properly implemented:
   - Verify src/lib/ has consent management code
   - Verify consent is required before AI routes
   - Verify settings page has consent toggle

3. Check if account deletion endpoint exists and works:
   - Verify DELETE /api/user or similar endpoint
   - Verify it cleans up all user data (resumes, AI settings, runners, applications)

## Constraints
- No code comments unless prefixed `// ponytail:`
- Do NOT commit
- Report what was created/fixed
