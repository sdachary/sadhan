import { NextResponse } from "next/server";
import { getSupabase } from '@/lib/db/supabase';
import { getAuthUser } from '@/lib/auth/auth';
import { generateRunnerToken, sha256Hex } from '@/lib/security/runner-token';

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getAuthUser(request);
    if (!user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json();
    const { name, status, rotateToken } = body;

    const updateCount = [name, status, rotateToken].filter(v => v !== undefined && v !== null).length;
    if (updateCount !== 1) {
      return NextResponse.json(
        { success: false, error: 'Provide exactly one of: name, status, or rotateToken' },
        { status: 400 }
      );
    }

    const supabase = getSupabase();
    if (!supabase) {
      return NextResponse.json({ error: 'Supabase not initialized' }, { status: 500 });
    }

    const { data: runner, error: fetchError } = await supabase
      .from('compute_runners')
      .select('id, user_id, name, status')
      .eq('id', id)
      .single();

    if (fetchError || !runner) {
      return NextResponse.json({ success: false, error: 'Not found' }, { status: 404 });
    }

    if (runner.user_id !== user.id) {
      return NextResponse.json({ success: false, error: 'Not found' }, { status: 404 });
    }

    if (rotateToken) {
      const token = generateRunnerToken();
      const tokenHash = sha256Hex(token);

      const { data, error } = await supabase
        .from('compute_runners')
        .update({ token_hash: tokenHash })
        .eq('id', id)
        .select('id, name, status')
        .single();

      if (error) throw error;

      return NextResponse.json({
        success: true,
        runner: { ...data, token },
        warning: 'Store this token now — it is shown only once.',
      });
    }

    const updates: Record<string, any> = {};
    if (name !== undefined) {
      if (typeof name !== 'string' || !name.trim()) {
        return NextResponse.json({ success: false, error: 'Invalid name' }, { status: 400 });
      }
      updates.name = name.trim();
    }
    if (status !== undefined) {
      if (status !== 'active' && status !== 'disabled') {
        return NextResponse.json({ success: false, error: 'Status must be active or disabled' }, { status: 400 });
      }
      updates.status = status;
    }

    const { data, error } = await supabase
      .from('compute_runners')
      .update(updates)
      .eq('id', id)
      .select('id, name, status, last_seen_at, created_at')
      .single();

    if (error) throw error;

    return NextResponse.json({ success: true, runner: data });
  } catch (error: any) {
    console.error('[ComputeRunners] PATCH error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to update runner' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getAuthUser(request);
    if (!user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;

    const supabase = getSupabase();
    if (!supabase) {
      return NextResponse.json({ error: 'Supabase not initialized' }, { status: 500 });
    }

    const { data: runner, error: fetchError } = await supabase
      .from('compute_runners')
      .select('id, user_id')
      .eq('id', id)
      .single();

    if (fetchError || !runner) {
      return NextResponse.json({ success: false, error: 'Not found' }, { status: 404 });
    }

    if (runner.user_id !== user.id) {
      return NextResponse.json({ success: false, error: 'Not found' }, { status: 404 });
    }

    const { error } = await supabase
      .from('compute_runners')
      .delete()
      .eq('id', id);

    if (error) throw error;

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('[ComputeRunners] DELETE error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to delete runner' },
      { status: 500 }
    );
  }
}