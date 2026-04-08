import { NextResponse } from "next/server";
import { getSupabase } from "@/lib/supabase";

export const runtime = "edge";

const ADZUNA_APP_ID = process.env.ADZUNA_APP_ID;
const ADZUNA_APP_KEY = process.env.ADZUNA_APP_KEY;

export async function POST(request: Request) {
  try {
    const { resumeUrl } = await request.json();

    const supabase = getSupabase();
  if (!supabase) {
      return NextResponse.json({ error: "Supabase not initialized" }, { status: 500 });
    }

    if (!resumeUrl) {
      return NextResponse.json({ error: "Resume URL is required" }, { status: 400 });
    }

    // 1. Check if hunt is active
    const { data: profile, error: profileError } = await supabase
      .from('user_profiles')
      .select('*')
      .eq('resume_url', resumeUrl)
      .single();

    if (profileError || !profile) {
      return NextResponse.json({ error: "Profile not found" }, { status: 404 });
    }

    if (!profile.is_active) {
      return NextResponse.json({ success: false, message: "Job hunt is currently stopped" });
    }

    // 2. Search Jobs via Adzuna
    // Using 'in' for India as default if not specified, or fallback to 'gb'
    const country = "in"; 
    const roles = profile.preferred_roles?.join(" ") || "Software Engineer";
    const location = profile.preferred_location || "";

    if (!ADZUNA_APP_ID || !ADZUNA_APP_KEY) {
      return NextResponse.json({ 
        success: false, 
        error: "Adzuna API keys missing. Please set ADZUNA_APP_ID and ADZUNA_APP_KEY." 
      }, { status: 500 });
    }

    const adzunaUrl = `https://api.adzuna.com/v1/api/jobs/${country}/search/1?app_id=${ADZUNA_APP_ID}&app_key=${ADZUNA_APP_KEY}&results_per_page=10&what=${encodeURIComponent(roles)}&where=${encodeURIComponent(location)}&content-type=application/json`;

    const response = await fetch(adzunaUrl);
    const jobData = await response.json();

    const jobs = jobData.results || [];
    const savedJobs = [];

    // 3. Save found jobs to applications table with status 'Found'
    for (const job of jobs) {
      const { data: savedJob, error: saveError } = await supabase
        .from('applications')
        .upsert({
          job_title: job.title,
          company_name: job.company.display_name,
          job_url: job.redirect_url,
          status: 'Found',
          updated_at: new Date().toISOString()
        }, { onConflict: 'job_url' }) // Assuming job_url is unique or we handle duplicates
        .select();

      if (!saveError && savedJob) {
        savedJobs.push(savedJob[0]);
      }
    }

    // 4. Update last_search_at
    await supabase
      .from('user_profiles')
      .update({ last_search_at: new Date().toISOString() })
      .eq('resume_url', resumeUrl);

    return NextResponse.json({ success: true, count: savedJobs.length, jobs: savedJobs });

  } catch (error: any) {
    console.error("Job search error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
