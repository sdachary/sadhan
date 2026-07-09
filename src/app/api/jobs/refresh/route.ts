import { NextResponse } from "next/server";
import { getSupabase } from '@/lib/db/supabase';
import { searchAllPortals, deduplicateJobs, calculateMatchScore, PORTAL_CONFIGS } from "@/lib/jobs/aggregator";
export const runtime = "edge";


async function generateJobHash(jobUrl: string | null, companyName: string, jobTitle: string): Promise<string> {
  const str = `${jobUrl || ''}|${companyName}|${jobTitle}`.toLowerCase();
  return crypto.subtle.digest('SHA-256', new TextEncoder().encode(str))
    .then(buf => Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join(''));
}

async function saveJobsToDatabase(supabase: any, jobs: any[], userId: string): Promise<number> {
  let saved = 0;
  
  for (const job of jobs) {
    try {
      const job_hash = await generateJobHash(job.url, job.company, job.title);
      
      const { data: existing } = await supabase
        .from('job_listings')
        .select('id')
        .eq('job_hash', job_hash)
        .eq('user_id', userId)
        .limit(1);
      
      if (existing && existing.length > 0) {
        await supabase
          .from('job_listings')
          .update({
            match_score: Math.max(job.match_score || 0, existing[0].match_score || 0),
            fetched_at: new Date().toISOString()
          })
          .eq('id', existing[0].id);
        continue;
      }
      
      const { error } = await supabase
        .from('job_listings')
        .insert({
          user_id: userId,
          job_title: job.title,
          company_name: job.company,
          job_url: job.url || null,
          location: job.location || null,
          description: job.description || null,
          match_score: job.match_score || 0,
          source: job.source,
          source_id: job.source_id,
          job_hash,
          posted_at: job.posted_at || new Date().toISOString(),
          fetched_at: new Date().toISOString()
        });
      
      if (!error) saved++;
    } catch (err) {
      console.error('Error saving job:', err);
    }
  }
  
  return saved;
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { 
      user_id,
      keywords, 
      location, 
      portals = Object.keys(PORTAL_CONFIGS),
      remote_only = false 
    } = body;

    const supabase = getSupabase();
    if (!supabase) {
      return NextResponse.json({ error: "Supabase not initialized" }, { status: 500 });
    }

    let userId = user_id;
    let userProfile = null;

    if (!userId) {
      const { data: profile } = await supabase
        .from('user_profiles')
        .select('id, preferred_roles, preferred_location, skills, preferences')
        .limit(1)
        .single();
      
      if (!profile) {
        return NextResponse.json({ error: "No user profile found" }, { status: 404 });
      }
      
      userId = profile.id;
      userProfile = profile;
    }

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

    let saved = 0;
    if (userId) {
      saved = await saveJobsToDatabase(supabase, scoredJobs, userId);
    }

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
    console.error("Jobs refresh error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}