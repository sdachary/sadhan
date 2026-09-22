import { NextResponse } from "next/server";
import { getSupabase } from '@/lib/db/supabase';
import { sha256Hex } from '@/lib/security/verification-token';

const APP_ORIGIN = process.env.SADHAN_APP_URL?.replace(/\/+$/, '') || 'https://sadhan.vayalabs.in';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const token = searchParams.get("token");
    if (!token) {
      return NextResponse.redirect(`${APP_ORIGIN}/verify-email?error=missing`);
    }

    const supabase = getSupabase();
    if (!supabase) {
      return NextResponse.redirect(`${APP_ORIGIN}/verify-email?error=server`);
    }

    const tokenHash = sha256Hex(token);

    const { data: vt, error } = await supabase
      .from('verification_tokens')
      .select('*')
      .eq('token_hash', tokenHash)
      .single();

    if (error || !vt) {
      return NextResponse.redirect(`${APP_ORIGIN}/verify-email?error=invalid`);
    }
    if (vt.used_at) {
      return NextResponse.redirect(`${APP_ORIGIN}/verify-email?error=used`);
    }
    if (new Date(vt.expires_at).getTime() < Date.now()) {
      return NextResponse.redirect(`${APP_ORIGIN}/verify-email?error=expired`);
    }

    await supabase
      .from('verification_tokens')
      .update({ used_at: new Date().toISOString() })
      .eq('id', vt.id);

    const { error: upErr } = await supabase
      .from('user_profiles')
      .update({
        email_verified: true,
        email_verified_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq('id', vt.user_id);

    if (upErr) {
      return NextResponse.redirect(`${APP_ORIGIN}/verify-email?error=server`);
    }

    return NextResponse.redirect(`${APP_ORIGIN}/verify-email?verified=1`);
  } catch (error: any) {
    console.error("Verify email error:", error);
    return NextResponse.redirect(`${APP_ORIGIN}/verify-email?error=server`);
  }
}