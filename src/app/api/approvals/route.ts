import { NextResponse } from "next/server";
import { getSupabase } from "@/lib/supabase";

export const runtime = "edge";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const limit = parseInt(searchParams.get('limit') || '20');
    const offset = parseInt(searchParams.get('offset') || '0');

    const supabase = getSupabase();
    if (!supabase) {
      return NextResponse.json({ error: "Supabase not initialized" }, { status: 500 });
    }

    let query = supabase
      .from('approval_queue')
      .select(`
        id,
        status,
        created_at,
        job:job_listings (
          id,
          title,
          company,
          location,
          url
        )
      `, { count: 'exact' });

    if (status) {
      query = query.eq('status', status);
    }

    const { data, error, count } = await query
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) throw error;

    const formattedData = (data || []).map((item: any) => ({
      id: item.id,
      job_id: item.job?.id,
      job_title: item.job?.title,
      company: item.job?.company,
      location: item.job?.location,
      status: item.status,
      created_at: item.created_at
    }));

    return NextResponse.json({
      data: formattedData,
      count: count || 0,
      limit,
      offset
    });

  } catch (error: any) {
    console.error("Approvals GET error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}