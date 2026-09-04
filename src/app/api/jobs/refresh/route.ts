import { NextResponse } from "next/server";
import { getSupabaseForUser } from '@/lib/db/supabase';
import { searchAllPortals, deduplicateJobs, calculateMatchScore, PORTAL_CONFIGS } from "@/lib/jobs/aggregator";
import { requireAuth, AuthError } from '@/lib/auth/auth';


async function generateJobHash(jobUrl: string | null, companyName: string, jobTitle: string): Promise<string> {
  const str = `${jobUrl || ''}|${companyName}|${jobTitle}`.toLowerCase();
  return crypto.subtle.digest('SHA-256', new TextEncoder().encode(str))
    .then(buf => Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join(''));
}

async function saveJobsToDatabase(supabase: any, jobs: any[], userId: string): Promise<number> {
  if (jobs.length === 0) return 0;

  const now = new Date().toISOString();

  const hashes = await Promise.all(
    jobs.map(job => generateJobHash(job.url, job.company, job.title))
  );

  const jobsWithHash = jobs.map((job, i) => ({ ...job, job_hash: hashes[i] }));

  const { data: existingRows } = await supabase
    .from('job_listings')
    .select('id, job_hash, match_score')
    .eq('user_id', userId)
    .in('job_hash', hashes);

  const existingMap = new Map<string, { id: string; match_score: number }>();
  for (const row of existingRows || []) {
    existingMap.set(row.job_hash, { id: row.id, match_score: row.match_score || 0 });
  }

  const toUpdate: { id: string; match_score: number }[] = [];
  const toInsert: any[] = [];

  for (const job of jobsWithHash) {
    const existing = existingMap.get(job.job_hash);
    if (existing) {
      toUpdate.push({
        id: existing.id,
        match_score: Math.max(job.match_score || 0, existing.match_score),
      });
    } else {
      toInsert.push({
        user_id: userId,
        job_title: job.title,
        company_name: job.company,
        job_url: job.url || null,
        location: job.location || null,
        description: job.description || null,
        match_score: job.match_score || 0,
        source: job.source,
        source_id: job.source_id,
        job_hash: job.job_hash,
        posted_at: job.posted_at || now,
        fetched_at: now,
      });
    }
  }

  let saved = 0;

  if (toUpdate.length > 0) {
    await Promise.all(
      toUpdate.map(u =>
        supabase
          .from('job_listings')
          .update({ match_score: u.match_score, fetched_at: now })
          .eq('id', u.id)
      )
    );
    saved += toUpdate.length;
  }

  if (toInsert.length > 0) {
    const { error } = await supabase
      .from('job_listings')
      .insert(toInsert);
    if (!error) saved += toInsert.length;
  }

  return saved;
}

export async function POST(request: Request) {
  try {
    const user = await requireAuth(request);
    const body = await request.json();
    const { 
      keywords, 
      location, 
      portals = Object.keys(PORTAL_CONFIGS),
      remote_only = false 
    } = body;

    const supabase = getSupabaseForUser(user.token);
    if (!supabase) {
      return NextResponse.json({ error: "Supabase not initialized" }, { status: 500 });
    }

    const userId = user.id;

    const { data: userProfile } = await supabase
      .from('user_profiles')
      .select('preferred_roles, preferred_location, skills, preferences')
      .eq('id', userId)
      .single();

    const effectiveKeywords = keywords || userProfile?.preferred_roles?.join(' ') || "Software Engineer";
    const effectiveLocation = location || userProfile?.preferred_location || "";

    const jobs = await searchAllPortals({
      keywords: effectiveKeywords,
      location: effectiveLocation,
      portals,
      remote_only
    });

    const dedupedJobs = deduplicateJobs(jobs);

    const scoredJobs = dedupedJobs.map(job => ({
      ...job,
      match_score: calculateMatchScore(job, effectiveKeywords)
    }));

    const saved = await saveJobsToDatabase(supabase, scoredJobs, userId);

    await supabase
      .from('user_profiles')
      .update({ last_search_at: new Date().toISOString() })
      .eq('id', userId);

    return NextResponse.json({
      success: true,
      found: dedupedJobs.length,
      saved,
      portals: portals.filter((p: string) => PORTAL_CONFIGS[p]?.enabled)
    });

  } catch (error: any) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    console.error("Jobs refresh error:", error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}