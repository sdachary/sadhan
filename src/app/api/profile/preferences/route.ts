import { NextResponse } from "next/server";
import { getSupabase } from '@/lib/db/supabase';
export const runtime = "edge";


export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { user_id, preferences } = body;

    if (!user_id) {
      return NextResponse.json({ success: false, error: "user_id is required" }, { status: 400 });
    }

    const supabase = getSupabase();
  if (!supabase) {
      return NextResponse.json({ error: "Supabase not initialized" }, { status: 500 });
    }

    const { data, error } = await supabase
      .from('user_profiles')
      .update({
        preferences: preferences || {},
        updated_at: new Date().toISOString()
      })
      .eq('user_id', user_id)
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json({ success: true, profile: data });

  } catch (error: any) {
    console.error("Preferences POST error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}