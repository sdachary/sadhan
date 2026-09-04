import { NextResponse } from "next/server";
import { getSupabaseForUser } from '@/lib/db/supabase';
import { requireAuth, AuthError } from '@/lib/auth/auth';


export type ActivityType = 'job_found' | 'match_ready' | 'needs_review' | 'applied' | 'interview' | 'offer' | 'rejected';

const VALID_ACTIVITY_TYPES: ActivityType[] = ['job_found', 'match_ready', 'needs_review', 'applied', 'interview', 'offer', 'rejected'];

export async function GET(request: Request) {
  try {
    const user = await requireAuth(request);
    const { searchParams } = new URL(request.url);
    const unread_only = searchParams.get('unread_only') === 'true';
    const limit = parseInt(searchParams.get('limit') || '50');
    const offset = parseInt(searchParams.get('offset') || '0');

    const supabase = getSupabaseForUser(user.token);
    if (!supabase) {
      return NextResponse.json({ error: "Supabase not initialized" }, { status: 500 });
    }

    let query = supabase.from('activities').select('*', { count: 'exact' })
      .eq('user_id', user.id);

    if (unread_only) {
      query = query.eq('read', false);
    }

    const { data, error, count } = await query
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) throw error;

    const { count: unreadCount } = await supabase
      .from('activities')
      .select('*', { count: 'exact', head: true })
      .eq('read', false)
      .eq('user_id', user.id);

    return NextResponse.json({
      success: true,
      activities: data || [],
      total: count || 0,
      unread_count: unreadCount || 0
    });

  } catch (error: any) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    console.error("Notifications GET error:", error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireAuth(request);
    const body = await request.json();
    const { type, message, metadata } = body;

    const supabase = getSupabaseForUser(user.token);
    if (!supabase) {
      return NextResponse.json({ error: "Supabase not initialized" }, { status: 500 });
    }

    if (!type || !message) {
      return NextResponse.json({ error: "type and message are required" }, { status: 400 });
    }

    if (!VALID_ACTIVITY_TYPES.includes(type)) {
      return NextResponse.json({ error: `Invalid activity type. Valid types: ${VALID_ACTIVITY_TYPES.join(', ')}` }, { status: 400 });
    }

    const { data, error } = await supabase
      .from('activities')
      .insert({
        user_id: user.id,
        type,
        message,
        metadata: metadata || null,
        read: false
      })
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json({ success: true, activity: data });

  } catch (error: any) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    console.error("Notifications POST error:", error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
