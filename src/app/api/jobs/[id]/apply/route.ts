import { NextResponse } from "next/server";
import { getSupabase } from "@/lib/supabase";

export const runtime = "edge";

async function generateJobHash(jobUrl: string | null, companyName: string, jobTitle: string): Promise<string> {
  const str = `${jobUrl || ''}|${companyName}|${jobTitle}`.toLowerCase();
  return crypto.subtle.digest('SHA-256', new TextEncoder().encode(str))
    .then(buf => Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join(''));
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    // Note: Auth is simplified - user_id comes from request body
    // TODO: Replace with proper auth (e.g., session/JWT) when auth is implemented
    const { user_id, cover_letter, notes } = body;

    const supabase = getSupabase();
    if (!supabase) {
      return NextResponse.json({ error: "Supabase not initialized" }, { status: 500 });
    }

    const { data: job, error: jobError } = await supabase
      .from('job_listings')
      .select('*')
      .eq('id', id)
      .single();

    if (jobError || !job) {
      return NextResponse.json({ error: "Job not found" }, { status: 404 });
    }

    const job_hash = await generateJobHash(job.job_url, job.company_name, job.job_title);

    const { data: existing } = await supabase
      .from('applications')
      .select('id')
      .eq('job_hash', job_hash)
      .limit(1);

    if (existing && existing.length > 0) {
      return NextResponse.json({ 
        error: "Duplicate application exists", 
        application_id: existing[0].id 
      }, { status: 409 });
    }

    const effectiveUserId = user_id || job.user_id;

    const now = new Date().toISOString();
    const { data: application, error } = await supabase
      .from('applications')
      .insert({
        user_id: effectiveUserId,
        company_name: job.company_name,
        job_title: job.job_title,
        job_url: job.job_url,
        location: job.location,
        salary_range: job.salary_range,
        source: job.source,
        cover_letter: cover_letter || null,
        notes: notes || null,
        status: 'APPLIED',
        job_hash,
        applied_at: now,
        updated_at: now
      })
      .select()
      .single();

    if (error) throw error;

    if (id) {
      await supabase
        .from('approval_queue')
        .delete()
        .eq('job_id', id);
    }

    return NextResponse.json({ 
      success: true, 
      application_id: application?.id 
    }, { status: 201 });

  } catch (error: any) {
    console.error("Job apply error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}