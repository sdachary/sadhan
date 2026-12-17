// Passwordless auth — email OTP and magic link, the same shape as sampada's
// worker. There is no password: a sign-in is proved by a six-digit code or a
// one-time link, both emailed. Only the SHA-256 hash of the secret is stored
// in sadhan.auth_challenges; the raw code or link never touches the database,
// and every challenge is single-use and expiring.
import { createHash, randomBytes, randomInt, randomUUID } from 'crypto';
import { getSupabase } from '@/lib/db/supabase';
import { sendEmail } from '@/lib/email/sendEmail';
import {
  createSession,
  getUserByEmail,
  normalizeEmail,
  validEmail,
  type LocalUser,
} from './auth-local';

export const OTP_TTL_MS = 10 * 60 * 1000;       // 10 minutes
export const MAGIC_LINK_TTL_MS = 15 * 60 * 1000; // 15 minutes
const OTP_MAX_ATTEMPTS = 5;

const APP_ORIGIN = process.env.SADHAN_APP_URL?.replace(/\/+$/, '') || 'https://sadhan.vayalabs.in';

export interface PasswordlessUser {
  id: string;
  email: string;
  name?: string;
}

export interface AuthOutcome {
  ok: boolean;
  status: number;
  message?: string;
  user?: PasswordlessUser;
  token?: string;
}

// The OTP hash is salted with the address, so a code is useless anywhere else;
// the magic-link hash is keyed by the token alone because the verifier only
// has the token.
function otpHash(email: string, code: string): string {
  return createHash('sha256').update(`otp:${email}:${code}`).digest('hex');
}

function magicLinkHash(token: string): string {
  return createHash('sha256').update(`magic_link:${token}`).digest('hex');
}

function publicUser(user: LocalUser): PasswordlessUser {
  return { id: user.id, email: user.email, name: user.name ?? undefined };
}

async function insertChallenge(row: {
  email: string;
  user_id?: string | null;
  purpose: 'otp' | 'magic_link';
  code_hash: string;
  expires_at: string;
}): Promise<string | null> {
  const supabase = getSupabase();
  if (!supabase) throw new Error('Supabase not configured');
  const { data, error } = await supabase
    .from('auth_challenges')
    .insert({ ...row, attempts: 0 })
    .select('id')
    .single();
  if (error) throw new Error(error.message);
  return data?.id ?? null;
}

async function deleteChallenge(id: string): Promise<void> {
  const supabase = getSupabase();
  if (!supabase) return;
  await supabase.from('auth_challenges').delete().eq('id', id);
}

// Claim the challenge while it is still unused. If two requests race, only
// one update matches and the other use is rejected.
async function claimChallenge(id: string): Promise<boolean> {
  const supabase = getSupabase();
  if (!supabase) return false;
  const { data, error } = await supabase
    .from('auth_challenges')
    .update({ used_at: new Date().toISOString() })
    .eq('id', id)
    .is('used_at', null)
    .select('id')
    .maybeSingle();
  if (error) throw new Error(error.message);
  return Boolean(data);
}

function expired(row: { expires_at: string }): boolean {
  return new Date(row.expires_at).getTime() <= Date.now();
}

// The account is created on the first successful challenge: proving the
// address is what creates it (sampada does the same).
async function getOrCreateUser(email: string, name?: string): Promise<LocalUser> {
  const existing = await getUserByEmail(email);
  if (existing) {
    if (!existing.email_verified) {
      const supabase = getSupabase();
      if (supabase) {
        await supabase
          .from('user_profiles')
          .update({ email_verified: true, email_verified_at: new Date().toISOString() })
          .eq('id', existing.id);
      }
      existing.email_verified = true;
    }
    return existing;
  }

  const supabase = getSupabase();
  if (!supabase) throw new Error('Supabase not configured');
  const { data, error } = await supabase
    .from('user_profiles')
    .insert({
      id: randomUUID(),
      email,
      name: name?.trim() || null,
      email_verified: true,
      email_verified_at: new Date().toISOString(),
    })
    .select('id,email,name,email_verified')
    .single();
  if (error) {
    // 23505: another request created the same address first.
    if (error.code === '23505') {
      const raced = await getUserByEmail(email);
      if (raced) return raced;
    }
    throw new Error(error.message);
  }
  return data as LocalUser;
}

export async function requestOtp(email: string): Promise<{ ok: boolean; message?: string }> {
  const normalized = normalizeEmail(email);
  if (!validEmail(normalized)) return { ok: false, message: 'Valid email required' };

  const code = String(randomInt(0, 1_000_000)).padStart(6, '0');
  const id = await insertChallenge({
    email: normalized,
    purpose: 'otp',
    code_hash: otpHash(normalized, code),
    expires_at: new Date(Date.now() + OTP_TTL_MS).toISOString(),
  });

  const sent = await sendEmail({
    to: normalized,
    subject: 'Your Sadhan sign-in code',
    text: `Hi,\n\nYour Sadhan sign-in code is ${code}\n\nIt expires in 10 minutes. If you did not ask for it, ignore this email.\n`,
    html: `<p>Hi,</p><p>Your Sadhan sign-in code is <strong style="font-size:20px;letter-spacing:3px">${code}</strong></p><p>It expires in 10 minutes. If you did not ask for it, ignore this email.</p>`,
  });
  if (!sent) {
    if (id) await deleteChallenge(id);
    return { ok: false, message: 'Failed to send the code. Try again shortly.' };
  }
  return { ok: true };
}

export async function verifyOtp(email: string, code: string, name?: string): Promise<AuthOutcome> {
  const normalized = normalizeEmail(email);
  if (!validEmail(normalized)) return { ok: false, status: 400, message: 'Valid email required' };
  if (!/^\d{6}$/.test((code || '').trim())) {
    return { ok: false, status: 400, message: 'Enter the six-digit code' };
  }

  const supabase = getSupabase();
  if (!supabase) return { ok: false, status: 500, message: 'Database not configured' };

  const { data: row, error } = await supabase
    .from('auth_challenges')
    .select('*')
    .eq('email', normalized)
    .eq('purpose', 'otp')
    .is('used_at', null)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) return { ok: false, status: 500, message: error.message };
  if (!row) return { ok: false, status: 400, message: 'That code has expired. Request a new one.' };
  if (expired(row)) return { ok: false, status: 400, message: 'That code has expired. Request a new one.' };
  if ((row.attempts ?? 0) >= OTP_MAX_ATTEMPTS) {
    return { ok: false, status: 429, message: 'Too many attempts. Request a new code.' };
  }
  if (row.code_hash !== otpHash(normalized, code.trim())) {
    await supabase.from('auth_challenges').update({ attempts: (row.attempts ?? 0) + 1 }).eq('id', row.id);
    return { ok: false, status: 400, message: 'That code is not right.' };
  }

  if (!(await claimChallenge(row.id))) {
    return { ok: false, status: 400, message: 'That code was already used.' };
  }

  const user = await getOrCreateUser(normalized, name);
  const token = await createSession(user);
  return { ok: true, status: 200, user: publicUser(user), token };
}

export async function requestMagicLink(email: string): Promise<{ ok: boolean; message?: string }> {
  const normalized = normalizeEmail(email);
  if (!validEmail(normalized)) return { ok: false, message: 'Valid email required' };

  const user = await getUserByEmail(normalized);
  // Never say whether the account exists — the answer is the same either way.
  if (!user) return { ok: true };

  const token = randomBytes(32).toString('base64url');
  const id = await insertChallenge({
    email: normalized,
    user_id: user.id,
    purpose: 'magic_link',
    code_hash: magicLinkHash(token),
    expires_at: new Date(Date.now() + MAGIC_LINK_TTL_MS).toISOString(),
  });

  const link = `${APP_ORIGIN}/auth/link?token=${encodeURIComponent(token)}`;
  const sent = await sendEmail({
    to: normalized,
    subject: 'Your Sadhan sign-in link',
    text: `Hi,\n\nOpen this link to sign in to Sadhan:\n${link}\n\nIt expires in 15 minutes and works once. If you did not ask for it, ignore this email.\n`,
    html: `<p>Hi,</p><p>Open this link to sign in to Sadhan:</p><p><a href="${link}">Sign in to Sadhan</a></p><p>It expires in 15 minutes and works once. If you did not ask for it, ignore this email.</p>`,
  });
  if (!sent) {
    if (id) await deleteChallenge(id);
    return { ok: false, message: 'Failed to send the link. Try again shortly.' };
  }
  return { ok: true };
}

export async function verifyMagicLink(token: string): Promise<AuthOutcome> {
  if (!token) return { ok: false, status: 400, message: 'Missing sign-in link' };

  const supabase = getSupabase();
  if (!supabase) return { ok: false, status: 500, message: 'Database not configured' };

  const { data: row, error } = await supabase
    .from('auth_challenges')
    .select('*')
    .eq('code_hash', magicLinkHash(token))
    .eq('purpose', 'magic_link')
    .is('used_at', null)
    .maybeSingle();
  if (error) return { ok: false, status: 500, message: error.message };
  if (!row) return { ok: false, status: 400, message: 'That link is invalid or has expired.' };
  if (expired(row)) return { ok: false, status: 400, message: 'That link has expired.' };

  if (!(await claimChallenge(row.id))) {
    return { ok: false, status: 400, message: 'That link was already used.' };
  }

  const user = await getUserByEmail(row.email);
  if (!user) return { ok: false, status: 400, message: 'That link is invalid or has expired.' };

  const sessionToken = await createSession(user);
  return { ok: true, status: 200, user: publicUser(user), token: sessionToken };
}
