import { NextResponse } from "next/server";
import { getSupabaseServiceRole } from '@/lib/db/supabase';
import { sha256Hex } from '@/lib/security/runner-token';

export async function POST(request: Request) {
  try {
    const authHeader = request.headers.get('authorization');
    if (!authHeader?.startsWith('Bearer ')) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }
    const token = authHeader.substring(7);
    const tokenHash = sha256Hex(token);

    const supabase = getSupabaseServiceRole();
    if (!supabase) {
      return NextResponse.json({ error: 'Supabase not initialized' }, { status: 500 });
    }

    const { data: runner, error: runnerError } = await supabase
      .from('compute_runners')
      .select('id, user_id')
      .eq('token_hash', tokenHash)
      .eq('status', 'active')
      .single();

    if (runnerError || !runner) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    await supabase
      .from('compute_runners')
      .update({ last_seen_at: new Date().toISOString() })
      .eq('id', runner.id);

    const { data: job, error: jobError } = await supabase
      .from('scan_jobs')
      .select('id, prefs')
      .eq('user_id', runner.user_id)
      .eq('status', 'queued')
      .order('created_at', { ascending: true })
      .limit(1)
      .maybeSingle();

    if (jobError) throw jobError;

    if (!job) {
      return NextResponse.json({ success: true, job: null });
    }

    const { error: updateError } = await supabase
      .from('scan_jobs')
      .update({
        status: 'claimed',
        runner_id: runner.id,
        claimed_at: new Date().toISOString(),
      })
      .eq('id', job.id)
      .eq('status', 'queued');

    if (updateError) throw updateError;

    const { data: updatedJob, error: fetchError } = await supabase
      .from('scan_jobs')
      .select('id, prefs')
      .eq('id', job.id)
      .single();

    if (fetchError) throw fetchError;

    return NextResponse.json({
      success: true,
      job: {
        scanJobId: updatedJob.id,
        prefs: updatedJob.prefs,
      },
    });
  } catch (error: any) {
    console.error('[ScanClaim] POST error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to claim job' },
      { status: 500 }
    );
  }
}