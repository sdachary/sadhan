import { createHash, createHmac, randomUUID, timingSafeEqual } from 'crypto';
import { getSupabase } from '@/lib/db/supabase';

const APP = 'sadhan';
const JWT_EXPIRY = 7 * 86400; // 7 days

export interface LocalUser {
  id: string;
  email: string;
  name?: string;
  email_verified?: boolean;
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

export function normalizeEmail(email: unknown): string {
  return typeof email === 'string' ? email.trim().toLowerCase() : '';
}

export function validEmail(email: string): boolean {
  return email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function hashToken(value: string): string {
  return createHash('sha256').update(value).digest('hex');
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

export async function getUserByEmail(email: string): Promise<LocalUser | null> {
  const supabase = getSupabase();
  if (!supabase) throw new Error('Supabase not configured');

  const { data, error } = await supabase
    .from('user_profiles')
    .select('id,email,name,email_verified')
    .eq('email', email)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data as LocalUser | null;
}

export async function createSession(user: LocalUser): Promise<string> {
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

  const user = await getUserByEmail(payload.email);
  if (!user || user.id !== payload.sub) return null;
  return { ...user, token };
}

export async function signOutSession(token: string): Promise<void> {
  if (!token) return;
  const supabase = getSupabase();
  if (!supabase) throw new Error('Supabase not configured');
  const { error } = await supabase.from('sessions').delete().eq('token_hash', hashToken(token));
  if (error) throw new Error(error.message);
}
