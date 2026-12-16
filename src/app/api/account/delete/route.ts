import { NextResponse } from "next/server";
import { getSupabase } from '@/lib/db/supabase';
import { getAuthUser } from '@/lib/auth/auth';

// DPDP right to erasure with a 48-hour cooling-off window (matches the UI
// promise "purged within 48 hours"). Nothing is deleted here — POST only
// records the request; a daily timer calls /api/account/purge for due rows.
// consent_records is NEVER erased (legal evidence). The local auth identity
// lives in user_profiles and is erased by the purge job, which makes its
// sessions invalid because session verification requires the profile.
const COOLDOWN_HOURS = 48;

async function authed(request: Request) {
  const user = await getAuthUser(request);
  if (!user) return { error: NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 }) };
  const supabase = getSupabase();
  if (!supabase) return { error: NextResponse.json({ success: false, error: "Supabase not configured" }, { status: 500 }) };
  return { user, supabase };
}

async function pendingFor(supabase: any, userId: string) {
  const { data, error } = await supabase.from('deletion_requests')
    .select('status,scheduled_for,requested_at')
    .eq('user_id', userId).eq('status', 'pending').maybeSingle();
  if (error) throw new Error(error.message);
  return data;
}

// GET: current pending request (if any) — drives the UI schedule/cancel panel.
export async function GET(request: Request) {
  try {
    const a = await authed(request);
    if ('error' in a) return a.error;
    const data = await pendingFor(a.supabase, a.user.id);
    return NextResponse.json({ success: true, request: data || null });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message || 'Internal server error' }, { status: 500 });
  }
}

// POST { confirmed: true }: schedule deletion 48h out (idempotent).
export async function POST(request: Request) {
  try {
    const a = await authed(request);
    if ('error' in a) return a.error;
    const body = await request.json().catch(() => ({}));
    if (!body.confirmed) {
      return NextResponse.json(
        { success: false, error: "Please confirm account deletion" },
        { status: 400 }
      );
    }

    const existing = await pendingFor(a.supabase, a.user.id);
    if (existing) {
      return NextResponse.json({
        success: true,
        message: "Deletion already scheduled",
        request: existing,
      });
    }

    const scheduled_for = new Date(Date.now() + COOLDOWN_HOURS * 3600 * 1000).toISOString();
    const { data, error } = await a.supabase.from('deletion_requests').insert({
      user_id: a.user.id,
      status: 'pending',
      scheduled_for,
    }).select('status,scheduled_for,requested_at').single();
    if (error) {
      return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
    return NextResponse.json({
      success: true,
      message: `Account scheduled for deletion. Data purges on ${new Date(scheduled_for).toLocaleDateString()} — cancel anytime before then.`,
      request: data,
    });
  } catch (error: any) {
    console.error("[Account Delete] Error:", error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// DELETE: cancel a pending request.
export async function DELETE(request: Request) {
  try {
    const a = await authed(request);
    if ('error' in a) return a.error;
    const existing = await pendingFor(a.supabase, a.user.id);
    if (!existing) {
      return NextResponse.json({ success: false, error: "No pending deletion request found" }, { status: 404 });
    }
    const { error } = await a.supabase.from('deletion_requests')
      .update({ status: 'cancelled', cancelled_at: new Date().toISOString() })
      .eq('user_id', a.user.id).eq('status', 'pending');
    if (error) {
      return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
    return NextResponse.json({ success: true, message: "Deletion request cancelled — your account is safe." });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message || 'Internal server error' }, { status: 500 });
  }
}
