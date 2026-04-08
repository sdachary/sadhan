import { NextResponse } from "next/server";
import { getSupabase } from "@/lib/supabase";
import { searchJobs } from "@/lib/jobs";
import { processAndMatchJobs } from "@/lib/jobs/processor";

export const runtime = "edge";

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 20;

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { 
      resumeUrl, 
      keywords, 
      location, 
      sources = ['all'], 
      remote_only = false,
      page = DEFAULT_PAGE,
      limit = DEFAULT_LIMIT
    } = body;

    const supabase = getSupabase();
    if (!supabase) {
      return NextResponse.json({ error: "Supabase not initialized" }, { status: 500 });
    }

    let userProfile = null;
    let userId = null;

    if (resumeUrl) {
      const { data: profile, error: profileError } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('resume_url', resumeUrl)
        .single();

      if (profileError || !profile) {
        return NextResponse.json({ error: "Profile not found" }, { status: 404 });
      }

      userProfile = profile;
      userId = profile.id;

      if (!profile.is_active) {
        return NextResponse.json({ success: false, message: "Job hunt is currently stopped" });
      }

      await supabase
        .from('user_profiles')
        .update({ last_search_at: new Date().toISOString() })
        .eq('resume_url', resumeUrl);
    }

    const effectiveKeywords = keywords || userProfile?.preferred_roles?.join(" ") || "Software Engineer";
    const effectiveLocation = location || userProfile?.preferred_location || "";

    const jobs = await searchJobs({
      keywords: effectiveKeywords,
      location: effectiveLocation,
      sources,
      remote_only
    });

    let processedJobs = jobs;
    let saved = 0;

    if (userProfile && userId) {
      const { jobs: matched, saved: savedCount } = await processAndMatchJobs(jobs, {
        userId,
        userProfile: {
          skills: userProfile.skills || [],
          preferredRoles: userProfile.preferred_roles || [],
          preferredLocation: userProfile.preferred_location || "",
          companyTypes: userProfile.company_types || [],
          experienceLevel: userProfile.experience_level || "mid",
          sectors: userProfile.sectors || []
        },
        matchThreshold: 70,
        saveAll: false,
        supabase
      });
      processedJobs = matched;
      saved = savedCount;
    }

    const total = processedJobs.length;
    const startIndex = (page - 1) * limit;
    const paginatedJobs = processedJobs.slice(startIndex, startIndex + limit);

    return NextResponse.json({
      success: true,
      jobs: paginatedJobs,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      },
      saved
    });

  } catch (error: any) {
    console.error("Job search error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}