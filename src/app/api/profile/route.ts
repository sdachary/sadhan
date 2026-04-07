import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

export const runtime = "edge";

// GET current profile based on resumeUrl
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const resumeUrl = searchParams.get("resumeUrl");

    if (!supabase) {
      return NextResponse.json({ error: "Supabase not initialized" }, { status: 500 });
    }

    let query = supabase.from('user_profiles').select('*');
    
    if (resumeUrl) {
      query = query.eq('resume_url', resumeUrl);
    } else {
      // Fallback: Get the most recent profile if no URL is provided
      query = query.order('updated_at', { ascending: false }).limit(1);
    }

    const { data, error } = await query.single();

    if (error && error.code !== 'PGRST116') { // PGRST116 is "No rows found"
      throw error;
    }

    return NextResponse.json({ success: true, profile: data || {} });

  } catch (error: any) {
    console.error("Profile GET error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

// POST update profile preferences
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { 
      resumeUrl, 
      preferred_roles, 
      preferred_location, 
      current_ctc, 
      expected_ctc 
    } = body;

    if (!supabase) {
      return NextResponse.json({ error: "Supabase not initialized" }, { status: 500 });
    }

    if (!resumeUrl) {
      return NextResponse.json({ error: "Resume URL is required to sync profile" }, { status: 400 });
    }

    const { data, error } = await supabase
      .from('user_profiles')
      .upsert({
        resume_url: resumeUrl,
        preferred_roles: preferred_roles || [],
        preferred_location: preferred_location || "",
        current_ctc: current_ctc || "",
        expected_ctc: expected_ctc || "",
        updated_at: new Date().toISOString()
      }, { onConflict: 'resume_url' })
      .select();

    if (error) throw error;

    return NextResponse.json({ success: true, profile: data[0] });

  } catch (error: any) {
    console.error("Profile POST error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
