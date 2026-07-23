import { jwtVerify, createRemoteJWKSet } from 'jose';

const BETTER_AUTH_URL = process.env.BETTER_AUTH_URL || 'http://140.245.227.176:4000/api/auth';
const betterAuthJWKS = createRemoteJWKSet(new URL(`${BETTER_AUTH_URL}/.well-known/jwks.json`));

export async function getAuthUser(request: Request): Promise<{ id: string; email?: string } | null> {
  const authHeader = request.headers.get("authorization");
  let token: string | null = null;
  if (authHeader?.startsWith("Bearer ")) {
    token = authHeader.substring(7);
  } else {
    const cookieHeader = request.headers.get("cookie");
    const match = cookieHeader?.match(/unnati_token=([^;]+)/);
    if (match) token = match[1];
  }

  if (token) {
    try {
      const { payload } = await jwtVerify(token, betterAuthJWKS);
      if (payload.sub) return { id: payload.sub, email: payload.email as string | undefined };
    } catch {
      return null;
    }
  }
  return null;
}
