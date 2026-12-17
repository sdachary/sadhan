import { NextResponse } from "next/server";
import { verifyMagicLink } from '@/lib/auth/auth-passwordless';
import { setAuthCookies } from '@/lib/auth/cookies';
import { checkRedisRateLimit, getClientIp } from '@/lib/rates/redis-rate-limit';

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const rl = await checkRedisRateLimit(`magic-link-verify:ip:${getClientIp(request)}`, 20, 60_000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "RATE_LIMITED", message: "Too many attempts. Try again shortly." },
        { status: 429, headers: { 'Retry-After': String(rl.retryAfter ?? 60) } }
      );
    }

    const token = typeof body.token === 'string' ? body.token : '';
    if (!token) {
      return NextResponse.json({ error: "TOKEN_REQUIRED", message: "Sign-in link required" }, { status: 400 });
    }

    const result = await verifyMagicLink(token);
    if (!result.ok || !result.user || !result.token) {
      return NextResponse.json(
        { error: "INVALID_LINK", message: result.message || "That link is invalid or has expired." },
        { status: result.status || 400 }
      );
    }

    const response = NextResponse.json({ user: result.user });
    setAuthCookies(response, result.token, result.user, request.headers.get('x-forwarded-proto') === 'https');
    return response;
  } catch (error: any) {
    console.error("Magic link verify error:", error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
