import { NextResponse } from "next/server";
import { getSupabase } from "@/lib/supabase";

export const runtime = "edge";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '10');
    const offset = parseInt(searchParams.get('offset') || '0');
    const sort = searchParams.get('sort') || 'match_score';

    const supabase = getSupabase();
    if (!supabase) {
      return NextResponse.json({ error: "Supabase not initialized" }, { status: 500 });
    }

    let query = supabase.from('job_listings').select('*', { count: 'exact' });

    const { data: profile } = await supabase
      .from('user_profiles')
      .select('id')
      .limit(1)
      .single();
    
    const userId = profile?.id;
    if (userId) {
      query = query.eq('user_id', userId);
    }

    if (sort === 'match_score') {
      query = query.order('match_score', { ascending: false });
    } else if (sort === 'posted_at') {
      query = query.order('posted_at', { ascending: false });
    }

    const { data, error, count } = await query
      .range(offset, offset + limit - 1);

    if (error) throw error;

    return NextResponse.json({
      data: data || [],
      count: count || 0,
      limit,
      offset
    });

  } catch (error: any) {
    console.error("Jobs listings GET error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}