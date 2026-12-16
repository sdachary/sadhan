import { createHash, createHmac, randomBytes, randomUUID, timingSafeEqual } from 'crypto';
import { getSupabase } from '@/lib/db/supabase';
import { sendEmail } from '@/lib/email/sendEmail';

const APP = 'sadhan';
const JWT_EXPIRY = 7 * 86400; // 7 days
const PBKDF2_ITERATIONS = 100_000;
const MIN_PASSWORD_LENGTH = 8;
const MAX_PASSWORD_LENGTH = 200;
const VERIFICATION_TOKEN_TTL = 24 * 60 * 60 * 1000;
const RESET_TOKEN_TTL = 60 * 60 * 1000;

// A well-formed hash that no password matches. Unknown emails still run one
// PBKDF2, so login does not reveal which addresses have accounts.
const DUMMY_PASSWORD_HASH = '0000000000000000000000000000000000000000000000000000000000000000';
const DUMMY_PASSWORD_SALT = '00000000000000000000000000000000';

export interface LocalUser {
  id: string;
  email: string;
  name?: string;
  email_verified?: boolean;
  password_hash?: string;
  password_salt?: string;
  password_iterations?: number;
}

export interface SessionPayload {
  sub: string;
  email: string;
  name?: string;
  exp: number;
  iat: number;
  jti: string;
  app: string;
}

export interface AuthResult {
  ok: boolean;
  status: number;
  data: any;
}

export type TokenFailure = 'missing' | 'invalid' | 'used' | 'expired';

function jwtSecret(): string {
  const secret = process.env.JWT_SECRET?.trim();
  if (!secret) {
    throw new Error('JWT_SECRET is not configured');
  }
  return secret;
}

function base64url(value: string | Buffer): string {
  return Buffer.from(value).toString('base64url');
}

function constantTimeEqual(a: string, b: string): boolean {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}

function normalizeEmail(email: unknown): string {
  return typeof email === 'string' ? email.trim().toLowerCase() : '';
}

function validPassword(password: unknown): password is string {
  return typeof password === 'string'
    && password.length >= MIN_PASSWORD_LENGTH
    && password.length <= MAX_PASSWORD_LENGTH;
}

function validEmail(email: string): boolean {
  return email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function hashToken(value: string): string {
  return createHash('sha256').update(value).digest('hex');
}

async function hashPassword(
  password: string,
  salt?: string,
  iterations = PBKDF2_ITERATIONS
): Promise<{ hash: string; salt: string; iterations: number }> {
  const saltBytes = salt ? Buffer.from(salt, 'hex') : randomBytes(16);
  const derived = await new Promise<Buffer>((resolve, reject) => {
    require('crypto').pbkdf2(password, saltBytes, iterations, 32, 'sha256', (err: any, key: any) => {
      if (err) reject(err);
      else resolve(key);
    });
  });
  return {
    hash: derived.toString('hex'),
    salt: saltBytes.toString('hex'),
    iterations,
  };
}

async function verifyPassword(user: Partial<LocalUser>, password: string): Promise<boolean> {
  if (!user.password_hash || !user.password_salt) return false;
  const iterations = user.password_iterations || PBKDF2_ITERATIONS;
  if (!Number.isInteger(iterations) || iterations < 1 || iterations > 1_000_000) return false;

  const computed = await hashPassword(password, user.password_salt, iterations);
  return constantTimeEqual(computed.hash, user.password_hash);
}

async function createLocalToken(payload: Omit<SessionPayload, 'exp' | 'iat' | 'jti' | 'app'>): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  const body: SessionPayload = {
    ...payload,
    jti: randomUUID(),
    app: APP,
    iat: now,
    exp: now + JWT_EXPIRY,
  };
  const header = base64url(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const encodedPayload = base64url(JSON.stringify(body));
  const data = `${header}.${encodedPayload}`;
  const signature = createHmac('sha256', jwtSecret()).update(data).digest('base64url');
  return `${data}.${signature}`;
}

async function verifyLocalToken(token: string): Promise<SessionPayload | null> {
  const secret = jwtSecret();
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;

    const [header, payload, signature] = parts;
    const decodedHeader = JSON.parse(Buffer.from(header, 'base64url').toString('utf8'));
    if (decodedHeader.alg !== 'HS256' || decodedHeader.typ !== 'JWT') return null;
    const expected = createHmac('sha256', secret).update(`${header}.${payload}`).digest('base64url');
    if (!constantTimeEqual(signature, expected)) return null;

    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as SessionPayload;
    if (decoded.app !== APP || !decoded.sub || !decoded.email) return null;
    if (!decoded.exp || decoded.exp <= Math.floor(Date.now() / 1000)) return null;
    return decoded;
  } catch {
    return null;
  }
}

async function getUserByEmail(email: string): Promise<LocalUser | null> {
  const supabase = getSupabase();
  if (!supabase) throw new Error('Supabase not configured');

  const { data, error } = await supabase
    .from('user_profiles')
    .select('id,email,name,email_verified,password_hash,password_salt,password_iterations')
    .eq('email', email)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data as LocalUser | null;
}

async function getUserById(id: string): Promise<LocalUser | null> {
  const supabase = getSupabase();
  if (!supabase) throw new Error('Supabase not configured');

  const { data, error } = await supabase
    .from('user_profiles')
    .select('id,email,name,email_verified,password_hash,password_salt,password_iterations')
    .eq('id', id)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data as LocalUser | null;
}

async function createSession(user: LocalUser): Promise<string> {
  const supabase = getSupabase();
  if (!supabase) throw new Error('Supabase not configured');

  const token = await createLocalToken({ sub: user.id, email: user.email, name: user.name });
  const now = new Date();
  const { error } = await supabase.from('sessions').insert({
    user_id: user.id,
    token_hash: hashToken(token),
    created_at: now.toISOString(),
    expires_at: new Date(now.getTime() + JWT_EXPIRY * 1000).toISOString(),
  });
  if (error) throw new Error(error.message);
  return token;
}

export async function resolveSessionToken(token: string): Promise<(LocalUser & { token: string }) | null> {
  if (!token) return null;
  const payload = await verifyLocalToken(token);
  if (!payload) return null;

  const supabase = getSupabase();
  if (!supabase) throw new Error('Supabase not configured');

  const { data: session, error: sessionError } = await supabase
    .from('sessions')
    .select('id')
    .eq('token_hash', hashToken(token))
    .gt('expires_at', new Date().toISOString())
    .maybeSingle();
  if (sessionError) throw new Error(sessionError.message);
  if (!session) return null;

  const user = await getUserById(payload.sub);
  if (!user || user.email !== payload.email) return null;
  return { ...user, token };
}

export async function signIn(email: string, password: string): Promise<AuthResult> {
  const normalizedEmail = normalizeEmail(email);
  if (!validEmail(normalizedEmail) || typeof password !== 'string') {
    return { ok: false, status: 401, data: { message: 'Invalid email or password' } };
  }

  const user = await getUserByEmail(normalizedEmail);
  const passwordOk = await verifyPassword(
    user?.password_hash && user.password_salt
      ? user
      : { password_hash: DUMMY_PASSWORD_HASH, password_salt: DUMMY_PASSWORD_SALT },
    password
  );
  if (!user || !passwordOk) {
    return { ok: false, status: 401, data: { message: 'Invalid email or password' } };
  }

  const token = await createSession(user);
  return {
    ok: true,
    status: 200,
    data: { user: { id: user.id, email: user.email, name: user.name }, token },
  };
}

export async function signUp(email: string, password: string, name?: string): Promise<AuthResult> {
  const normalizedEmail = normalizeEmail(email);
  if (!validEmail(normalizedEmail) || !validPassword(password)) {
    return {
      ok: false,
      status: 400,
      data: {
        message: validEmail(normalizedEmail)
          ? `Password must be between ${MIN_PASSWORD_LENGTH} and ${MAX_PASSWORD_LENGTH} characters`
          : 'Valid email required',
      },
    };
  }

  const existing = await getUserByEmail(normalizedEmail);
  if (existing) {
    return { ok: false, status: 409, data: { message: 'Email already registered' } };
  }

  const passwordData = await hashPassword(password);
  const supabase = getSupabase();
  if (!supabase) return { ok: false, status: 500, data: { message: 'Supabase not configured' } };

  const { data, error } = await supabase
    .from('user_profiles')
    .insert({
      email: normalizedEmail,
      name: typeof name === 'string' && name.trim() ? name.trim() : null,
      email_verified: false,
      password_hash: passwordData.hash,
      password_salt: passwordData.salt,
      password_iterations: passwordData.iterations,
    })
    .select('id,email,name,email_verified,password_hash,password_salt,password_iterations')
    .single();
  if (error) {
    if (error.code === '23505') {
      return { ok: false, status: 409, data: { message: 'Email already registered' } };
    }
    return { ok: false, status: 500, data: { message: 'Registration failed' } };
  }

  const user = data as LocalUser;
  const token = await createSession(user);
  return {
    ok: true,
    status: 200,
    data: { user: { id: user.id, email: user.email, name: user.name }, token },
  };
}

export async function issueLocalToken(
  purpose: 'verify' | 'reset',
  user: { id?: string; email: string }
): Promise<string> {
  const supabase = getSupabase();
  if (!supabase) throw new Error('Supabase not configured');

  const token = randomBytes(32).toString('base64url');
  const table = purpose === 'verify' ? 'verification_tokens' : 'password_reset_tokens';
  const ttl = purpose === 'verify' ? VERIFICATION_TOKEN_TTL : RESET_TOKEN_TTL;
  const row: Record<string, unknown> = {
    user_id: user.id || null,
    email: user.email,
    token_hash: hashToken(token),
    expires_at: new Date(Date.now() + ttl).toISOString(),
  };
  const { error } = await supabase.from(table).insert(row);
  if (error) throw new Error(error.message);
  return token;
}

export async function deleteLocalToken(purpose: 'verify' | 'reset', token: string): Promise<void> {
  const supabase = getSupabase();
  if (!supabase) throw new Error('Supabase not configured');
  const table = purpose === 'verify' ? 'verification_tokens' : 'password_reset_tokens';
  const { error } = await supabase.from(table).delete().eq('token_hash', hashToken(token));
  if (error) throw new Error(error.message);
}

export async function consumeLocalToken(
  purpose: 'verify' | 'reset',
  token: string
): Promise<{ ok: true; row: any } | { ok: false; reason: TokenFailure }> {
  if (!token) return { ok: false, reason: 'missing' };
  const supabase = getSupabase();
  if (!supabase) throw new Error('Supabase not configured');

  const table = purpose === 'verify' ? 'verification_tokens' : 'password_reset_tokens';
  const { data: row, error } = await supabase
    .from(table)
    .select('*')
    .eq('token_hash', hashToken(token))
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!row) return { ok: false, reason: 'invalid' };
  if (row.used_at) return { ok: false, reason: 'used' };
  if (new Date(row.expires_at).getTime() <= Date.now()) return { ok: false, reason: 'expired' };

  // Claim the row while it is still unused. If two requests race, only one
  // update matches and the other token use is rejected.
  const { data: claimed, error: claimError } = await supabase
    .from(table)
    .update({ used_at: new Date().toISOString() })
    .eq('id', row.id)
    .is('used_at', null)
    .select('*')
    .maybeSingle();
  if (claimError) throw new Error(claimError.message);
  if (!claimed) return { ok: false, reason: 'used' };
  return { ok: true, row: claimed };
}

export async function requestPasswordReset(email: string, redirectTo?: string): Promise<AuthResult> {
  const normalizedEmail = normalizeEmail(email);
  if (!validEmail(normalizedEmail)) return { ok: false, status: 400, data: { message: 'Valid email required' } };

  const user = await getUserByEmail(normalizedEmail);
  const token = await issueLocalToken('reset', { id: user?.id, email: normalizedEmail });
  const origin = (redirectTo || process.env.SADHAN_APP_URL || 'https://sadhan.vayalabs.in').replace(/\/+$/, '');
  const link = `${origin}/reset-password?token=${encodeURIComponent(token)}`;

  const sent = await sendEmail({
    to: normalizedEmail,
    subject: 'Reset your Sadhan password',
    text: `Hi,\n\nUse this link to set a new password:\n${link}\n\nThis link expires in 1 hour. If you did not request it, you can ignore this email.\n`,
    html: `<p>Hi,</p><p>Use this link to set a new password:</p><p><a href="${link}">Set new password</a></p><p>This link expires in 1 hour. If you did not request it, you can ignore this email.</p>`,
  });
  if (!sent) {
    await deleteLocalToken('reset', token);
    return { ok: false, status: 500, data: { message: 'Failed to send reset email' } };
  }

  return { ok: true, status: 200, data: { success: true } };
}

export async function resetPassword(token: string, newPassword: string): Promise<AuthResult> {
  if (!validPassword(newPassword)) {
    return {
      ok: false,
      status: 400,
      data: { message: `Password must be between ${MIN_PASSWORD_LENGTH} and ${MAX_PASSWORD_LENGTH} characters` },
    };
  }

  const consumed = await consumeLocalToken('reset', token);
  if (!consumed.ok) {
    return { ok: false, status: 400, data: { message: 'Invalid or expired reset token' } };
  }

  const email = normalizeEmail(consumed.row.email);
  const user = await getUserByEmail(email);
  const passwordData = await hashPassword(newPassword);
  const supabase = getSupabase();
  if (!supabase) return { ok: false, status: 500, data: { message: 'Supabase not configured' } };

  if (user) {
    const { error } = await supabase
      .from('user_profiles')
      .update({
        password_hash: passwordData.hash,
        password_salt: passwordData.salt,
        password_iterations: passwordData.iterations,
        updated_at: new Date().toISOString(),
      })
      .eq('id', user.id);
    if (error) return { ok: false, status: 500, data: { message: 'Failed to update password' } };

    // A password reset revokes every existing session.
    const { error: sessionError } = await supabase.from('sessions').delete().eq('user_id', user.id);
    if (sessionError) return { ok: false, status: 500, data: { message: 'Failed to revoke sessions' } };
  } else {
    const { error } = await supabase
      .from('user_profiles')
      .insert({
        email,
        name: null,
        email_verified: false,
        password_hash: passwordData.hash,
        password_salt: passwordData.salt,
        password_iterations: passwordData.iterations,
      });
    if (error && error.code !== '23505') {
      return { ok: false, status: 500, data: { message: 'Failed to create account' } };
    }
  }

  return { ok: true, status: 200, data: { success: true } };
}

export async function signOutSession(token: string): Promise<void> {
  if (!token) return;
  const supabase = getSupabase();
  if (!supabase) throw new Error('Supabase not configured');
  const { error } = await supabase.from('sessions').delete().eq('token_hash', hashToken(token));
  if (error) throw new Error(error.message);
}
