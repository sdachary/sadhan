import { getSupabase } from '@/lib/db/supabase';
import { sendEmail } from '@/lib/email/sendEmail';
import { generateVerificationToken, sha256Hex } from '@/lib/security/verification-token';

const APP_ORIGIN = process.env.SADHAN_APP_URL?.replace(/\/+$/, '') || 'https://sadhan.vayalabs.in';

export async function issueVerification(user: { id: string; email: string }): Promise<{ ok: boolean; error?: string }> {
  const supabase = getSupabase();
  if (!supabase) return { ok: false, error: "Supabase not initialized" };

  const token = generateVerificationToken();
  const tokenHash = sha256Hex(token);
  const expiresAt = new Date(Date.now() + 24 * 3600 * 1000).toISOString();

  const { error } = await supabase.from('verification_tokens').insert({
    user_id: user.id,
    token_hash: tokenHash,
    email: user.email,
    expires_at: expiresAt,
  });

  if (error) return { ok: false, error: error.message };

  const link = `${APP_ORIGIN}/verify-email?token=${token}`;
  const sent = await sendEmail({
    to: user.email,
    subject: "Verify your email — Sadhan",
    text: `Hi,\n\nPlease confirm your email by opening this link:\n${link}\n\nThis link expires in 24 hours. If you didn't create a Sadhan account, you can ignore this email.\n`,
    html: `<p>Hi,</p><p>Please confirm your email by clicking below:</p><p><a href="${link}">Verify email</a></p><p>This link expires in 24 hours. If you didn't create a Sadhan account, you can ignore this email.</p>`,
  });

  if (!sent) return { ok: false, error: "Failed to send verification email" };
  return { ok: true };
}