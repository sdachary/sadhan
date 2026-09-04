import { NextResponse } from "next/server";
import { getSupabaseForUser } from '@/lib/db/supabase';
import { requireAuth, AuthError } from '@/lib/auth/auth';


interface ApprovalItem {
  id: string;
  user_id: string;
  job_id: string;
  status: 'pending' | 'approved' | 'rejected';
  created_at: string;
  resolved_at?: string;
  job?: {
    id: string;
    title: string;
    company: string;
    location?: string;
    url: string;
  };
}

interface UpdateApprovalRequest {
  id: string;
  status: 'approved' | 'rejected';
}

export async function GET(request: Request) {
  try {
    const user = await requireAuth(request);
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const limit = parseInt(searchParams.get('limit') || '20');
    const offset = parseInt(searchParams.get('offset') || '0');

    const supabase = getSupabaseForUser(user.token);
    if (!supabase) {
      return NextResponse.json(
        { error: 'Supabase not initialized' },
        { status: 500 }
      );
    }

    let query = supabase
      .from('approval_queue')
      .select(`
        id,
        user_id,
        job_id,
        status,
        created_at,
        resolved_at,
        job:job_listings (
          id,
          title,
          company,
          location,
          url
        )
      `, { count: 'exact' })
      .eq('user_id', user.id);

    if (status) {
      query = query.eq('status', status);
    }

    const { data, error, count } = await query
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) throw error;

    const formattedData: ApprovalItem[] = (data || []).map((item: any) => ({
      id: item.id,
      user_id: item.user_id,
      job_id: item.job_id,
      status: item.status,
      created_at: item.created_at,
      resolved_at: item.resolved_at,
      job: item.job ? {
        id: item.job.id,
        title: item.job.title,
        company: item.job.company,
        location: item.job.location,
        url: item.job.url,
      } : undefined,
    }));

    return NextResponse.json({
      data: formattedData,
      count: count || 0,
      limit,
      offset,
    });

  } catch (error: any) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    console.error('[Approvals] GET error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireAuth(request);
    const body: UpdateApprovalRequest = await request.json();
    const { id, status } = body;

    if (!id || !status) {
      return NextResponse.json(
        { success: false, error: 'id and status are required' },
        { status: 400 }
      );
    }

    if (!['approved', 'rejected'].includes(status)) {
      return NextResponse.json(
        { success: false, error: 'status must be "approved" or "rejected"' },
        { status: 400 }
      );
    }

    const supabase = getSupabaseForUser(user.token);
    if (!supabase) {
      return NextResponse.json(
        { error: 'Supabase not initialized' },
        { status: 500 }
      );
    }

    const { data, error } = await supabase
      .from('approval_queue')
      .update({
        status,
        resolved_at: new Date().toISOString(),
      })
      .eq('id', id)
      .eq('user_id', user.id)
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json({
      success: true,
      data,
    });

  } catch (error: any) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    console.error('[Approvals] POST error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
