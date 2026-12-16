import { resolveSessionToken } from '@/lib/auth/auth-local';

function requestToken(request: Request): string | null {
  const authHeader = request.headers.get('authorization');
  if (authHeader?.startsWith('Bearer ')) {
    return authHeader.substring(7);
  }

  const cookieHeader = request.headers.get('cookie');
  const match = cookieHeader?.match(/(?:^|;\s*)sadhan_token=([^;]+)/);
  if (!match) return null;
  try {
    return decodeURIComponent(match[1]);
  } catch {
    return match[1];
  }
}

export async function getAuthUser(request: Request): Promise<{ id: string; email?: string; token: string } | null> {
  const token = requestToken(request);
  if (!token) return null;

  const user = await resolveSessionToken(token);
  if (!user) return null;
  return { id: user.id, email: user.email, token };
}

export async function getAuthUserByToken(token: string): Promise<{ id: string; email?: string; name?: string; token: string } | null> {
  if (!token) return null;

  const user = await resolveSessionToken(token);
  if (!user) return null;
  return { id: user.id, email: user.email, name: user.name, token };
}

export async function requireAuth(request: Request): Promise<{ id: string; email?: string; token: string }> {
  const user = await getAuthUser(request);
  if (!user) {
    throw new AuthError();
  }
  return user;
}

export class AuthError extends Error {
  constructor() {
    super('Unauthorized');
    this.name = 'AuthError';
  }
}
