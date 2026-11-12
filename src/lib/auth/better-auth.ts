const BETTER_AUTH_URL = process.env.BETTER_AUTH_URL || 'https://api.vayalabs.in/api/auth';
const APP_NAME = process.env.APP_NAME || 'sadhan';
const APP_ORIGIN = process.env.SADHAN_APP_URL?.replace(/\/+$/, '') || 'https://sadhan.vayalabs.in';

interface BaResult {
  ok: boolean;
  status: number;
  data: any;
}

export async function baFetch(path: string, opts: { method?: string; headers?: Record<string, string>; body?: Record<string, any> } = {}): Promise<BaResult> {
  const url = `${BETTER_AUTH_URL}${path}`;
  const res = await fetch(url, {
    method: opts.method || 'POST',
    headers: {
      'Content-Type': 'application/json',
      // Node fetch adds sec-fetch-mode: cors → Better-Auth forces origin validation; send our trusted origin
      'Origin': APP_ORIGIN,
      ...opts.headers,
    },
    body: opts.body ? JSON.stringify(opts.body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  return { ok: res.ok, status: res.status, data };
}

export function isAllowedApp(user: { app?: string } | undefined | null): boolean {
  return !user || !user.app || user.app === APP_NAME;
}

export function signIn(email: string, password: string) {
  return baFetch('/sign-in/email', { body: { email, password, app: APP_NAME } });
}

export function signUp(email: string, password: string, name?: string) {
  return baFetch('/sign-up/email', { body: { email, password, name, app: APP_NAME } });
}

export function signOut(token: string) {
  return baFetch('/sign-out', { headers: { Authorization: `Bearer ${token}` } });
}

export function getSession(token: string) {
  return baFetch('/verify', { method: 'GET', headers: { Authorization: `Bearer ${token}` } });
}

export function forgotPassword(email: string, redirectTo: string) {
  return baFetch('/forget-password', { body: { email, redirectTo, app: APP_NAME } });
}

export function resetPassword(token: string, newPassword: string) {
  return baFetch('/reset-password', {
    headers: { Authorization: `Bearer ${token}` },
    body: { newPassword },
  });
}
