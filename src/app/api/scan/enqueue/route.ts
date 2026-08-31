import { NextResponse } from "next/server";
import { getSupabase } from '@/lib/db/supabase';
import { getAuthUser } from '@/lib/auth/auth';

export async function POST(request: Request) {
  try {
    const user = await getAuthUser(request);
    if (!user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { prefs } = body;

    if (prefs !== undefined && (typeof prefs !== 'object' || prefs === null)) {
      return NextResponse.json(
        { success: false, error: 'prefs must be an object' },
        { status: 400 }
      );
    }

    const safePrefs = {
      role: typeof prefs?.role === 'string' ? prefs.role : '',
      location: typeof prefs?.location === 'string' ? prefs.location : '',
      skills: Array.isArray(prefs?.skills) ? prefs.skills.filter((s: any) => typeof s === 'string') : [],
    };

    const supabase = getSupabase();
    if (!supabase) {
      return NextResponse.json({ error: 'Supabase not initialized' }, { status: 500 });
    }

    const { data, error } = await supabase
      .from('scan_jobs')
      .insert({
        user_id: user.id,
        status: 'queued',
        prefs: safePrefs,
      })
      .select('id')
      .single();

    if (error) throw error;

    return NextResponse.json({ success: true, scanJobId: data.id });
  } catch (error: any) {
    console.error('[ScanEnqueue] POST error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to enqueue scan job' },
      { status: 500 }
    );
  }
}