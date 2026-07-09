import { NextResponse } from "next/server";
import { getSupabase } from '@/lib/db/supabase';
export const runtime = "edge";


export async function POST(request: Request) {
  try {
    const { resumeUrl, active } = await request.json();

    const supabase = getSupabase();
  if (!supabase) {
      return NextResponse.json({ error: "Supabase not initialized" }, { status: 500 });
    }

    if (!resumeUrl) {
      return NextResponse.json({ error: "Resume URL is required to toggle hunt" }, { status: 400 });
    }

    const { data, error } = await supabase
      .from('user_profiles')
      .update({ is_active: !!active })
      .eq('resume_url', resumeUrl)
      .select();

    if (error) throw error;

    return NextResponse.json({ success: true, active: !!active, profile: data[0] });

  } catch (error: any) {
    console.error("Hunt Toggle error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
