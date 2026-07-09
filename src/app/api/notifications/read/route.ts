import { NextResponse } from "next/server";
import { getSupabase } from '@/lib/db/supabase';
export const runtime = "edge";


export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const { ids, all, user_id } = body;

    const supabase = getSupabase();
  if (!supabase) {
      return NextResponse.json({ error: "Supabase not initialized" }, { status: 500 });
    }

    if (!user_id) {
      return NextResponse.json({ error: "user_id is required" }, { status: 400 });
    }

    const updateQuery = supabase.from('activities').update({ read: true }).eq('user_id', user_id);

    if (all) {
      const { error } = await updateQuery;
      if (error) throw error;
    } else if (ids && Array.isArray(ids) && ids.length > 0) {
      const { error } = await updateQuery.in('id', ids);
      if (error) throw error;
    } else {
      return NextResponse.json({ error: "Either ids (array) or all (true) is required" }, { status: 400 });
    }

    return NextResponse.json({ success: true });

  } catch (error: any) {
    console.error("Notifications read PUT error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
