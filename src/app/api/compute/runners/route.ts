import { NextResponse } from "next/server";
import { getSupabase } from '@/lib/db/supabase';
import { getAuthUser } from '@/lib/auth/auth';
import { generateRunnerToken, sha256Hex } from '@/lib/security/runner-token';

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
      .from('compute_runners')
      .select('id, name, status, last_seen_at, created_at')
      .eq('user_id', user.id)
      .order('created_at', { ascending: true });

    if (error) throw error;

    return NextResponse.json({ success: true, runners: data || [] });
  } catch (error: any) {
    console.error('[ComputeRunners] GET error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to fetch runners' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const user = await getAuthUser(request);
    if (!user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { name } = body;

    if (!name || typeof name !== 'string' || !name.trim()) {
      return NextResponse.json(
        { success: false, error: 'Name is required' },
        { status: 400 }
      );
    }

    const token = generateRunnerToken();
    const tokenHash = sha256Hex(token);

    const supabase = getSupabase();
    if (!supabase) {
      return NextResponse.json({ error: 'Supabase not initialized' }, { status: 500 });
    }

    const { data: profileData } = await supabase
      .from('user_profiles')
      .select('id')
      .eq('user_id', user.id)
      .single();

    const profileId = profileData?.id || user.id;

    const { data, error } = await supabase
      .from('compute_runners')
      .insert({
        user_id: user.id,
        name: name.trim(),
        token_hash: tokenHash,
      })
      .select('id, name, status, created_at')
      .single();

    if (error) throw error;

    return NextResponse.json({
      success: true,
      runner: {
        ...data,
        token,
      },
      warning: 'Store this token now — it is shown only once.',
    });
  } catch (error: any) {
    console.error('[ComputeRunners] POST error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to create runner' },
      { status: 500 }
    );
  }
}