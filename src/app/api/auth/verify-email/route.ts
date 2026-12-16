import { NextResponse } from 'next/server';
import { consumeLocalToken } from '@/lib/auth/auth-local';
import { getSupabase } from '@/lib/db/supabase';

const APP_ORIGIN = process.env.SADHAN_APP_URL?.replace(/\/+$/, '') || 'https://sadhan.vayalabs.in';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const token = searchParams.get("token");
    if (!token) {
      return NextResponse.redirect(`${APP_ORIGIN}/verify-email?error=missing`);
    }

    const consumed = await consumeLocalToken('verify', token);
    if (!consumed.ok) {
      const error = consumed.reason === 'expired'
        ? 'expired'
        : consumed.reason === 'used'
          ? 'used'
          : 'invalid';
      return NextResponse.redirect(`${APP_ORIGIN}/verify-email?error=${error}`);
    }

    const supabase = getSupabase();
    if (!supabase || !consumed.row.user_id) {
      return NextResponse.redirect(`${APP_ORIGIN}/verify-email?error=server`);
    }

    const now = new Date().toISOString();
    const { data, error } = await supabase
      .from('user_profiles')
      .update({
        email_verified: true,
        email_verified_at: now,
        updated_at: now,
      })
      .eq('id', consumed.row.user_id)
      .select('id')
      .maybeSingle();
    if (error || !data) {
      return NextResponse.redirect(`${APP_ORIGIN}/verify-email?error=server`);
    }

    return NextResponse.redirect(`${APP_ORIGIN}/verify-email?verified=1`);
  } catch (error: any) {
    console.error("Verify email error:", error);
    return NextResponse.redirect(`${APP_ORIGIN}/verify-email?error=server`);
  }
}
