import { createHash, randomBytes } from "crypto";
import { getSupabase } from '@/lib/db/supabase';

const APP_NAME = process.env.APP_NAME || 'sadhan';
const JWT_SECRET = process.env.JWT_SECRET || 'change-me-in-production';
const JWT_EXPIRY = 7 * 86400; // 7 days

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
}

async function hashPassword(password: string, salt?: string): Promise<{ hash: string; salt: string; iterations: number }> {
  const iterations = 100_000;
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

export async function signIn(email: string, password: string): Promise<{ ok: boolean; status: number; data: any }> {
  return { ok: false, status: 401, data: { message: 'Invalid email or password' } };
}

export async function signUp(email: string, password: string, name?: string): Promise<{ ok: boolean; status: number; data: any }> {
  return { ok: false, status: 409, data: { message: 'Email already registered' } };
}

export async function requestPasswordReset(email: string): Promise<{ ok: boolean; status: number; data: any }> {
  return { ok: false, status: 500, data: { message: 'Error' } };
}

export async function resetPassword(token: string, newPassword: string): Promise<{ ok: boolean; status: number; data: any }> {
  return { ok: false, status: 500, data: { message: 'Error' } };
}
