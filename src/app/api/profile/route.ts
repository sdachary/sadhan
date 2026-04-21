import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { getSupabase } from "@/lib/supabase";

export const runtime = "edge";

interface AuthUser {
  id: string;
  email?: string;
}

async function getAuthUser(request: Request): Promise<AuthUser | null> {
  const authHeader = request.headers.get("authorization");
  const supabase = getSupabase();
  if (!supabase) return null;
  
  let token = null;
  
  if (authHeader?.startsWith("Bearer ")) {
    token = authHeader.substring(7);
  } else {
    const cookieHeader = request.headers.get("cookie");
    const match = cookieHeader?.match(/sb-access-token=([^;]+)/);
    if (match) token = match[1];
  }
  
  if (token) {
    const { data: { user }, error } = await supabase.auth.getUser(token);
    if (!error && user) return { id: user.id, email: user.email };
  }
  return null;
}

// GET current profile for authenticated user
export async function GET(request: Request) {
  try {
    const user = await getAuthUser(request);
    if (!user) {
      return NextResponse.json({ success: true, profile: null });
    }

    const { searchParams } = new URL(request.url);
    const resumeUrl = searchParams.get("resumeUrl");

    const supabase = getSupabase();
    if (!supabase) {
      return NextResponse.json({ error: "Supabase not initialized" }, { status: 500 });
    }

    let query = supabase.from('user_profiles').select('*');
    
    if (resumeUrl) {
      query = query.eq('resume_url', resumeUrl);
    } else {
      // Get profile by user_id for authenticated user
      query = query.eq('user_id', user.id);
    }

    const { data, error } = await query.single();

    if (error && error.code !== 'PGRST116') {
      throw error;
    }

    return NextResponse.json({ success: true, profile: data });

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

    const supabase = getSupabase();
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

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const { user_id, email, name, preferred_roles, preferred_location, company_types, sectors, experience_level, current_ctc, expected_ctc, skills, match_threshold, preferences } = body;

    if (!user_id) {
      return NextResponse.json({ success: false, error: "user_id is required" }, { status: 400 });
    }

    const supabase = getSupabase();
  if (!supabase) {
      return NextResponse.json({ error: "Supabase not initialized" }, { status: 500 });
    }

    const updateData: Record<string, any> = { updated_at: new Date().toISOString() };

    if (email !== undefined) updateData.email = email;
    if (name !== undefined) updateData.name = name;
    if (preferred_roles !== undefined) updateData.preferred_roles = preferred_roles;
    if (preferred_location !== undefined) updateData.preferred_location = preferred_location;
    if (company_types !== undefined) updateData.company_types = company_types;
    if (sectors !== undefined) updateData.sectors = sectors;
    if (experience_level !== undefined) updateData.experience_level = experience_level;
    if (current_ctc !== undefined) updateData.current_ctc = current_ctc;
    if (expected_ctc !== undefined) updateData.expected_ctc = expected_ctc;
    if (skills !== undefined) updateData.skills = skills;
    if (match_threshold !== undefined) updateData.match_threshold = match_threshold;
    if (preferences !== undefined) updateData.preferences = preferences;

    const { data, error } = await supabase
      .from('user_profiles')
      .update(updateData)
      .eq('user_id', user_id)
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json({ success: true, profile: data });

  } catch (error: any) {
    console.error("Profile PUT error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
