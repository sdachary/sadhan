import { NextResponse } from "next/server";
import { getSupabase } from '@/lib/db/supabase';
export const runtime = "edge";


export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('user_id');

    const supabase = getSupabase();
  if (!supabase) {
      return NextResponse.json({ error: "Supabase not initialized" }, { status: 500 });
    }

    if (!userId) {
      return NextResponse.json({ error: "user_id is required" }, { status: 400 });
    }

    const { count, error } = await supabase
      .from('activities')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId)
      .eq('read', false);

    if (error) throw error;

    return NextResponse.json({ success: true, count: count || 0 });

  } catch (error: any) {
    console.error("Unread count GET error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
