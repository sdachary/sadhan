#!/usr/bin/env node
// Sadhan BYOC scan-worker (Bite 4 / Bite 7).
//
// Polls the sadhan API for queued scan_jobs, runs a remote-job scan for the
// job's prefs (role/location/skills), and reports results back. Authenticates
// with the runner token minted in the sadhan web UI (Settings -> Compute).
//
// Contract (src/app/api/scan/* in the sadhan repo):
//   claim : POST /api/scan/claim   Body: {} -> { job: { scanJobId, prefs } | null }
//   report: POST /api/scan/report  Body: { scanJobId, status:'done'|'failed',
//                                   jobs?: [{ link,title,company,location?,
//                                   description?,skills?,matchScore?,postedAt? }],
//                                   error? }
//
// Env (from .env next to this file, or process env):
//   SADHAN_BASE_URL      e.g. http://127.0.0.1:9402 (tunnel to oradb:4002)
//   RUNNER_TOKEN         opaque token from Settings -> Compute (shown once)
//   POLL_INTERVAL_SECONDS=60   min 30

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const HERE = dirname(fileURLToPath(import.meta.url));

function loadEnv() {
  const envPath = join(HERE, '.env');
  const out = { ...process.env };
  try {
    for (const line of readFileSync(envPath, 'utf8').split('\n')) {
      const t = line.trim();
      if (!t || t.startsWith('#')) continue;
      const eq = t.indexOf('=');
      if (eq === -1) continue;
      out[t.slice(0, eq).trim()] = t.slice(eq + 1).trim();
    }
  } catch {
    // no .env file; rely on process env
  }
  return out;
}

const env = loadEnv();
const BASE = (env.SADHAN_BASE_URL || 'http://127.0.0.1:9402').replace(/\/$/, '');
const TOKEN = env.RUNNER_TOKEN;
const POLL_MS = Math.max(30, parseInt(env.POLL_INTERVAL_SECONDS || '60', 10)) * 1000;

if (!TOKEN || TOKEN === 'PASTE_RUNNER_TOKEN_HERE') {
  console.error('[scan-worker] RUNNER_TOKEN is not set. Mint one in sadhan Settings -> Compute and add it to .env');
  process.exit(2);
}

const authHeaders = { Authorization: `Bearer ${TOKEN}`, 'Content-Type': 'application/json' };

async function api(path, body) {
  const res = await fetch(`${BASE}${path}`, {
    method: 'POST',
    headers: authHeaders,
    body: JSON.stringify(body),
  });
  const text = await res.text();
  let json;
  try {
    json = JSON.parse(text);
  } catch {
    json = { raw: text };
  }
  return { status: res.status, json };
}

// Lightweight remote-job scan for prefs. Kept dependency-free (fetch is global).
async function scanRemote(prefs) {
  const keyword = (prefs?.role || '').trim();
  const jobs = [];

  try {
    const u = new URL('https://remotive.com/api/remote-jobs');
    if (keyword) u.searchParams.set('search', keyword);
    u.searchParams.set('limit', '50');
    const res = await fetch(u, { headers: { Accept: 'application/json' } });
    if (res.ok) {
      const data = await res.json();
      for (const j of data.jobs || []) {
        const loc = j.candidate_required_location || 'Remote';
        if (prefs?.location && !loc.toLowerCase().includes(prefs.location.toLowerCase())) continue;
        jobs.push({
          link: j.url,
          title: j.title,
          company: j.company_name,
          location: loc,
          description: (j.description || '').slice(0, 4000),
          skills: typeof j.tags === 'object' && j.tags ? j.tags : [],
          matchScore: 0.5,
          postedAt: j.pub_date ? new Date(j.pub_date).toISOString() : undefined,
        });
      }
    }
  } catch (e) {
    console.error('[scan-worker] remotive error:', e.message);
  }

  if (jobs.length >= 500) jobs.length = 500;
  return jobs;
}

async function pollOnce() {
  try {
    const { status, json } = await api('/api/scan/claim', {});
    if (status === 401) {
      console.error('[scan-worker] Unauthorized (status 401). Is the token active/valid?');
      return;
    }
    if (!json?.success || !json?.job) return;

    const { scanJobId, prefs } = json.job;
    console.log(`[scan-worker] claimed ${scanJobId}`, JSON.stringify(prefs));

    let jobs = [];
    try {
      jobs = await scanRemote(prefs || {});
      if (jobs.length === 0) {
        const r = await api('/api/scan/report', {
          scanJobId, status: 'failed',
          error: 'scan produced no results',
        });
        console.log(`[scan-worker] reported failed (${r.status}): no results for ${scanJobId}`);
        return;
      }
    } catch (e) {
      const r = await api('/api/scan/report', {
        scanJobId, status: 'failed', error: e.message,
      });
      console.error(`[scan-worker] scan failed, reported (${r.status}):`, e.message);
      return;
    }

    const r = await api('/api/scan/report', { scanJobId, status: 'done', jobs });
    console.log(`[scan-worker] reported done (${r.status}): ${r.json?.ingested ?? '?'} ingested`);
  } catch (e) {
    console.error('[scan-worker] poll error:', e.message);
  }
}

// Run once if invoked with `--once`, else poll forever.
if (process.argv.includes('--once')) {
  await pollOnce();
} else {
  console.log(`[scan-worker] polling ${BASE} every ${POLL_MS / 1000}s`);
  // eslint-disable-next-line no-constant-condition
  while (true) {
    await pollOnce();
    await new Promise((r) => setTimeout(r, POLL_MS));
  }
}
