import { NextResponse } from "next/server";
import { getSupabase } from '@/lib/db/supabase';

// Purge executor for deletion_requests due rows. Called by the daily
// sadhan-purge.timer on oradb (never by browsers): requires x-cron-secret to
// match CRON_SECRET, else 401. Missing CRON_SECRET fails closed (500) so a
// misconfigured deploy can never purge.
//
// Erases app data per user but NEVER consent_records (DPDP evidence must
// survive erasure). The local auth identity is in user_profiles and is erased
// below; its sessions stop working because session verification requires the
// profile.
const PURGE_TABLES = [
  "notifications",
  "activities",
  "ai_cache",
  "portal_credentials",
  "approval_queue",
  "user_ai_settings",
  "job_listings",
  "sessions",
  "verification_tokens",
  "password_reset_tokens",
];

export async function POST(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) {
    return NextResponse.json({ success: false, error: "Purge not configured" }, { status: 500 });
  }
  if (request.headers.get('x-cron-secret') !== secret) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }

  const supabase = getSupabase();
  if (!supabase) {
    return NextResponse.json({ success: false, error: "Supabase not configured" }, { status: 500 });
  }

  const now = new Date().toISOString();
  const { data: due, error: listError } = await supabase.from('deletion_requests')
    .select('id,user_id').eq('status', 'pending').lte('scheduled_for', now);
  if (listError) {
    return NextResponse.json({ success: false, error: listError.message }, { status: 500 });
  }

  let purged = 0;
  const errors: string[] = [];
  for (const req of due || []) {
    try {
      const { data: apps } = await supabase.from('applications').select('id').eq('user_id', req.user_id);
      const appIds = (apps || []).map((a: any) => a.id);
      if (appIds.length > 0) {
        const { error } = await supabase.from('application_documents').delete().in('application_id', appIds);
        if (error) throw new Error(`application_documents: ${error.message}`);
      }
      await supabase.from('applications').delete().eq('user_id', req.user_id);
      for (const t of PURGE_TABLES) {
        const { error } = await supabase.from(t).delete().eq('user_id', req.user_id);
        if (error) throw new Error(`${t}: ${error.message}`);
      }
      await supabase.from('user_profiles').delete().eq('id', req.user_id);
      const { error: markError } = await supabase.from('deletion_requests')
        .update({ status: 'completed', completed_at: new Date().toISOString() })
        .eq('id', req.id);
      if (markError) throw new Error(`mark completed: ${markError.message}`);
      purged += 1;
    } catch (e: any) {
      errors.push(e.message || 'unknown purge error');
    }
  }
  return NextResponse.json({ success: errors.length === 0, purged, pending: (due || []).length, errors });
}
