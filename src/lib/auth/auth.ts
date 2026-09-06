const BETTER_AUTH_URL = process.env.BETTER_AUTH_URL || 'http://acharylab.140.245.227.176.nip.io/api/auth';
const APP_NAME = process.env.APP_NAME || 'sadhan';

export async function getAuthUser(request: Request): Promise<{ id: string; email?: string; token: string } | null> {
  const authHeader = request.headers.get("authorization");
  let token: string | null = null;
  if (authHeader?.startsWith("Bearer ")) {
    token = authHeader.substring(7);
  } else {
    const cookieHeader = request.headers.get("cookie");
    const match = cookieHeader?.match(/sadhan_token=([^;]+)/);
    if (match) token = match[1];
  }

  if (token) {
    try {
      const res = await fetch(`${BETTER_AUTH_URL}/verify`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!res.ok) return null;
      const data = await res.json();
      if (!data.valid) return null;
      if (data.user?.app && data.user.app !== APP_NAME) return null;
      return { id: data.user.id, email: data.user.email, token };
    } catch {
      return null;
    }
  }
  return null;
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
