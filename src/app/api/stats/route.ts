import { NextResponse } from "next/server";
import { getSupabaseForUser } from '@/lib/db/supabase';
import { requireAuth, AuthError } from '@/lib/auth/auth';

export async function GET(request: Request) {
  try {
    const user = await requireAuth(request);

    const supabase = await getSupabaseForUser(user.id);
    if (!supabase) {
      return NextResponse.json({ error: 'Supabase not initialized' }, { status: 500 });
    }

    const today = new Date().toISOString().split('T')[0];

    const [totalRes, statusRes, todayRes, profileRes] = await Promise.all([
      supabase.from('applications').select('id', { count: 'exact', head: true }),
      supabase.from('applications').select('status'),
      supabase.from('applications').select('id', { count: 'exact', head: true })
        .eq('status', 'FOUND')
        .gte('applied_at', today),
      supabase.from('user_profiles').select('created_at').eq('id', user.id).single(),
    ]);

    const total = totalRes.count || 0;
    const todayCount = todayRes.count || 0;
    const created_at = profileRes.data?.created_at;
    const activeDays = created_at
      ? Math.floor((Date.now() - new Date(created_at).getTime()) / (1000 * 60 * 60 * 24))
      : 0;

    const rows = statusRes.data || [];
    const pendingReview = rows.filter(r => r.status === 'FOUND').length;
    const interviewsScheduled = rows.filter(r => r.status === 'INTERVIEW').length;
    const offersReceived = rows.filter(r => r.status === 'OFFER').length;

    return NextResponse.json({
      totalApplications: total,
      jobsFoundToday: todayCount,
      pendingReview,
      interviewsScheduled,
      offersReceived,
      activeDays,
    });
  } catch (error: any) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    console.error('Stats API error:', error);
    return NextResponse.json({ error: 'Failed to fetch stats' }, { status: 500 });
  }
}
