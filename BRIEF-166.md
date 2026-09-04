# ACHA-166: BYOC Runner Wiring

## Context
Sadhan has a BYOC (Bring Your Own Compute) system where users can plug in their own runner (laptop, VM) to power job scans. The infrastructure exists:
- Runner CRUD: src/app/api/compute/runners/ (GET/POST/PATCH/DELETE)
- Scan queue: src/app/api/scan/enqueue (POST), src/app/api/scan/jobs (GET)
- Runner protocol: src/app/api/scan/claim (POST), src/app/api/scan/report (POST)
- DB tables: compute_runners, scan_jobs

## Task
Wire the BYOC runner end-to-end:

1. Check if a runner daemon/client exists anywhere in the repo (scripts/, tools/, or standalone)
2. If not, create a simple runner daemon at scripts/runner.mjs that:
   - Reads RUNNER_TOKEN from env
   - Polls POST /api/scan/claim every 30s with the bearer token
   - When a job is claimed, executes the scan (job scanning logic)
   - Posts results to POST /api/scan/report
   - Handles errors gracefully
3. Ensure the scan/claim endpoint properly uses service-role Supabase (from ACHA-164 fix)
4. Ensure scan/report endpoint validates runner ownership of the job
5. Add a README section or script comment explaining how to run the runner

## Constraints
- No code comments unless prefixed `// ponytail:`
- Do NOT commit
- Run `npm test` after changes
- Report what was built/fixed
