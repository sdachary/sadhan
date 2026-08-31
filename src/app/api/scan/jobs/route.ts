import { NextResponse } from "next/server";
import { getSupabase } from '@/lib/db/supabase';
import { getAuthUser } from '@/lib/auth/auth';

export async function GET(request: Request) {
  try {
    const user = await getAuthUser(request);
    if (!user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const supabase = getSupabase();
    if (!supabase) {
      return NextResponse.json({ error: 'Supabase not initialized' }, { status: 500 });
    }

    const { data, error } = await supabase
      .from('scan_jobs')
      .select('id, status, prefs, result_ids, error, created_at, finished_at')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(25);

    if (error) throw error;

    return NextResponse.json({ success: true, jobs: data || [] });
  } catch (error: any) {
    console.error('[ScanJobs] GET error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to fetch scan jobs' },
      { status: 500 }
    );
  }
}