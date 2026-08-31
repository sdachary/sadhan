# Runner Contract (BYOC)

## Concept

Bring Your Own Compute (BYOC). The platform does **not** open inbound ports. Your runner (laptop, VM, Fly.io, Koyeb, etc.) **polls** the platform for work and **reports** results back. All communication is HTTPS, outbound from the runner.

## Endpoints

- `POST /api/scan/claim` — Claim the next queued scan job for the runner's owner
- `POST /api/scan/report` — Report job results (done/failed) with job listings

Both endpoints use **Bearer token** authentication:
```
Authorization: Bearer <runner-token>
```
The token is generated once when you create a runner in Settings → Compute. Store it securely — it is shown only once.

## Job Payload Schema (report endpoint)

```json
{
  "scanJobId": "uuid",
  "status": "done" | "failed",
  "jobs": [
    {
      "link": "https://example.com/job/123",
      "title": "Software Engineer",
      "company": "Acme Corp",
      "location": "San Francisco, CA",
      "description": "Full job description...",
      "skills": ["React", "TypeScript", "Node.js"],
      "matchScore": 85,
      "postedAt": "2026-08-15T10:30:00Z"
    }
  ],
  "error": "optional error message when status=failed"
}
```

**Required fields per job:** `link` (URL), `title`, `company`. All others optional.

## Caps

- Maximum **500 jobs** per report call
- Maximum **2 MB** request body
- Exceeding either returns `413 Payload Too Large`

## Lifecycle

```
queued → claimed → running → done
                    └─→ failed
```

1. **queued** — Created by user via in-app scan enqueue
2. **claimed** — Runner calls `/claim`, gets oldest queued job for its owner
3. **running** — Runner processes the job (sets status internally)
4. **done** — Runner calls `/report` with `jobs[]`, platform upserts into `job_listings`
5. **failed** — Runner calls `/report` with `status: "failed"` and `error`

**Note:** The runner sets status at report time; `/claim` returns a job with its prefs.

## Failure Safety

- Dead runner → job stays `claimed` indefinitely
- User can **Retry** a failed job in Settings → Compute (re-enqueues with same prefs)
- Disable a runner in Settings → stops new claims (runner status = `disabled`)
- Rotate token → invalidates old token immediately

## Example Flow (Pseudo-code)

```javascript
// Runner token from Settings → Compute (store securely)
const TOKEN = process.env.RUNNER_TOKEN;
const BASE = 'https://your-platform.com'; // or http://localhost:3000

async function poll() {
  while (true) {
    // 1. Claim a job
    const claimRes = await fetch(`${BASE}/api/scan/claim`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${TOKEN}`, 'Content-Type': 'application/json' },
    });
    const claim = await claimRes.json();
    if (!claim.success) { console.error(claim.error); await sleep(30000); continue; }
    if (!claim.job) { await sleep(10000); continue; } // nothing to do

    const { scanJobId, prefs } = claim.job;
    console.log(`Claimed ${scanJobId} with prefs`, prefs);

    // 2. Run your scanning engine here
    let jobs = [];
    let error = null;
    try {
      jobs = await runYourScanner(prefs); // returns array of job objects
    } catch (e) {
      error = e.message;
    }

    // 3. Report result
    const reportRes = await fetch(`${BASE}/api/scan/report`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${TOKEN}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        scanJobId,
        status: error ? 'failed' : 'done',
        jobs: error ? undefined : jobs,
        error,
      }),
    });
    const report = await reportRes.json();
    console.log('Reported:', report);

    // 4. Wait before next poll
    await sleep(5000);
  }
}

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

poll().catch(console.error);
```

## Enqueueing Scans (In-App)

Users enqueue scans from the dashboard with their preferences (role, location, skills). The runner just polls — it doesn't need to know the search criteria.

```bash
# Example: enqueue via API (requires user session cookie)
curl -X POST https://your-platform.com/api/scan/enqueue \
  -H "Content-Type: application/json" \
  -d '{"prefs": {"role": "backend", "location": "remote", "skills": ["go", "postgres"]}}'
```

Returns `{ "success": true, "scanJobId": "..." }`.