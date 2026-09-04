import { NextResponse } from "next/server";
import { getSupabase } from '@/lib/db/supabase';
import { requireAuth, AuthError } from '@/lib/auth/auth';


export async function GET(request: Request) {
  try {
    const user = await requireAuth(request);

    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '10');
    const page = parseInt(searchParams.get('page') || '1');
    const sort = searchParams.get('sort') || 'match_score';
    const minScore = parseInt(searchParams.get('min_score') || '0');

    const supabase = getSupabase();
    if (!supabase) {
      return NextResponse.json({ error: "Supabase not initialized" }, { status: 500 });
    }

    let query = supabase.from('job_listings').select('*', { count: 'exact' })
      .eq('user_id', user.id);

    if (minScore > 0) {
      query = query.or(`match_score.gte.${minScore},eval_score.gte.${minScore}`);
    }

    if (sort === 'match_score') {
      query = query.order('match_score', { ascending: false });
    } else if (sort === 'eval_score') {
      query = query.order('eval_score', { ascending: false });
    } else if (sort === 'fetched_at' || sort === 'posted_at') {
      query = query.order('fetched_at', { ascending: false });
    } else {
      query = query.order('created_at', { ascending: false });
    }

    const offset = (page - 1) * limit;
    const { data, error, count } = await query
      .range(offset, offset + limit - 1);

    if (error) throw error;

    return NextResponse.json({
      data: data || [],
      pagination: {
        page,
        limit,
        count: count || 0,
        totalPages: Math.ceil((count || 0) / limit)
      }
    });

  } catch (error: any) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    console.error("Jobs listings GET error:", error);
    return NextResponse.json({ error: 'Failed to fetch listings' }, { status: 500 });
  }
}