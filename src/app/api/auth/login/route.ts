import { NextResponse } from "next/server";
import { signIn } from '@/lib/auth/auth-local';
import { setAuthCookies } from '@/lib/auth/cookies';
import { checkRedisRateLimit, getClientIp } from '@/lib/rates/redis-rate-limit';

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    // Honeypot: bots submit the hidden #website field — swallow without acting.
    if (typeof body.website === 'string' && body.website.length > 0) {
      return NextResponse.json({ user: { id: 'honeypot' }, message: 'Logged in' });
    }

    const rl = await checkRedisRateLimit(`login:ip:${getClientIp(request)}`, 10, 60_000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "RATE_LIMITED", message: "Too many login attempts. Try again shortly." },
        { status: 429, headers: { 'Retry-After': String(rl.retryAfter ?? 60) } }
      );
    }

    const { email, password } = body;
    if (!email || !password) {
      return NextResponse.json({ error: "Email and password required" }, { status: 400 });
    }

    const authResult = await signIn(email, password);
    if (!authResult.ok) {
      return NextResponse.json(
        { error: "UNAUTHORIZED", message: authResult.data?.message || "Invalid email or password" },
        { status: authResult.status }
      );
    }

    const user = authResult.data?.user;
    const token = authResult.data?.token;
    if (!user || !token) {
      return NextResponse.json({ error: "Authentication failed" }, { status: 500 });
    }

    const response = NextResponse.json({
      user: { id: user.id, email: user.email, name: user.name },
    });

    setAuthCookies(response, token, { id: user.id, email: user.email, name: user.name }, request.headers.get('x-forwarded-proto') === 'https');

    return response;
  } catch (error: any) {
    console.error("Login error:", error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
