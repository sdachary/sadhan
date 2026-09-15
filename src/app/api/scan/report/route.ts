import { NextResponse } from "next/server";
import { getSupabaseServiceRole } from '@/lib/db/supabase';
import { sha256Hex } from '@/lib/security/runner-token';

async function verifyRunner(request: Request): Promise<{ supabase: any; runner: any } | NextResponse> {
  const authHeader = request.headers.get('authorization');
  if (!authHeader?.startsWith('Bearer ')) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }
  const token = authHeader.substring(7);
  const tokenHash = sha256Hex(token);

  const supabase = getSupabaseServiceRole();
  if (!supabase) {
    return NextResponse.json({ error: 'Supabase not initialized' }, { status: 500 });
  }

  const { data: runner, error: runnerError } = await supabase
    .from('compute_runners')
    .select('id, user_id')
    .eq('token_hash', tokenHash)
    .eq('status', 'active')
    .single();

  if (runnerError || !runner) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  await supabase
    .from('compute_runners')
    .update({ last_seen_at: new Date().toISOString() })
    .eq('id', runner.id);

  return { supabase, runner };
}

async function ingestJobs(supabase: any, jobs: any[], userId: string): Promise<{ ingested: number; resultIds: string[]; errors: string[] }> {
  const errors: string[] = [];
  const resultIds: string[] = [];
  let ingested = 0;

  for (const j of jobs) {
    try {
      if (!j.link || !j.title || !j.company) {
        errors.push(`Missing required fields (link, title, company) in job: ${JSON.stringify(j).slice(0, 100)}`);
        continue;
      }

      const portalJobId = sha256Hex(j.link);

      const { data: upserted, error: upsertError } = await supabase
        .from('job_listings')
        .upsert(
          {
            portal: 'byoc',
            portal_job_id: portalJobId,
            title: j.title,
            company: j.company,
            location: j.location || null,
            description: j.description || null,
            url: j.link,
            skills: j.skills || null,
            match_score: typeof j.matchScore === 'number' ? j.matchScore : null,
            posted_at: j.postedAt ? new Date(j.postedAt).toISOString() : null,
            fetched_at: new Date().toISOString(),
            user_id: userId,
          },
          { onConflict: 'portal,portal_job_id' }
        )
        .select('id')
        .single();

      if (upsertError) throw upsertError;

      resultIds.push(upserted.id);
      ingested++;
    } catch (e) {
      errors.push(`Failed to upsert job: ${e instanceof Error ? e.message : 'Unknown error'}`);
    }
  }

  return { ingested, resultIds, errors };
}

export async function POST(request: Request) {
  try {
    const contentLength = request.headers.get('content-length');
    if (contentLength && parseInt(contentLength, 10) > 2_000_000) {
      return NextResponse.json({ success: false, error: 'Payload too large' }, { status: 413 });
    }

    const verified = await verifyRunner(request);
    if (verified instanceof NextResponse) return verified;
    const { supabase, runner } = verified;

    const body = await request.json();
    const { scanJobId, status, jobs, error } = body;

    if (!scanJobId || !status) {
      return NextResponse.json({ success: false, error: 'scanJobId and status are required' }, { status: 400 });
    }

    if (status !== 'done' && status !== 'failed') {
      return NextResponse.json({ success: false, error: 'Status must be done or failed' }, { status: 400 });
    }

    const { data: job, error: jobError } = await supabase
      .from('scan_jobs')
      .select('id, runner_id, user_id')
      .eq('id', scanJobId)
      .single();

    if (jobError || !job) {
      return NextResponse.json({ success: false, error: 'Not found' }, { status: 404 });
    }

    if (job.runner_id !== runner.id) {
      return NextResponse.json({ success: false, error: 'Not found' }, { status: 404 });
    }

    if (status === 'failed') {
      const { error: updateError } = await supabase
        .from('scan_jobs')
        .update({
          status: 'failed',
          error: typeof error === 'string' ? error : 'Unknown error',
          finished_at: new Date().toISOString(),
        })
        .eq('id', scanJobId);

      if (updateError) throw updateError;

      return NextResponse.json({ success: true });
    }

    if (!Array.isArray(jobs) || jobs.length === 0) {
      return NextResponse.json({ success: false, error: 'jobs array is required for done status' }, { status: 400 });
    }

    if (jobs.length > 500) {
      return NextResponse.json({ success: false, error: 'Too many jobs (max 500)' }, { status: 413 });
    }

    const { ingested, resultIds, errors } = await ingestJobs(supabase, jobs, job.user_id);

    const { error: updateError } = await supabase
      .from('scan_jobs')
      .update({
        status: 'done',
        result_ids: resultIds,
        finished_at: new Date().toISOString(),
        error: null,
      })
      .eq('id', scanJobId);

    if (updateError) throw updateError;

    return NextResponse.json({ success: true, ingested, errors });
  } catch (error: any) {
    console.error('[ScanReport] POST error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}