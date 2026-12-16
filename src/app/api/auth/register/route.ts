import { NextResponse } from "next/server";
import { signUp } from '@/lib/auth/auth-local';
import { issueVerification } from '@/lib/email/verification';
import { setAuthCookies } from '@/lib/auth/cookies';
import { checkRedisRateLimit, getClientIp } from '@/lib/rates/redis-rate-limit';

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    // Honeypot: bots submit the hidden #website field — swallow without acting.
    if (typeof body.website === 'string' && body.website.length > 0) {
      return NextResponse.json({ user: { id: 'honeypot' }, message: 'Registered' });
    }

    const rl = await checkRedisRateLimit(`register:ip:${getClientIp(request)}`, 5, 60_000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "RATE_LIMITED", message: "Too many registrations. Try again shortly." },
        { status: 429, headers: { 'Retry-After': String(rl.retryAfter ?? 60) } }
      );
    }

    const { email, password, name } = body;
    if (!email || !password) {
      return NextResponse.json({ error: "Email and password required" }, { status: 400 });
    }

    const authResult = await signUp(email, password, name);
    if (!authResult.ok) {
      if (authResult.status === 409) {
        return NextResponse.json(
          { error: "CONFLICT", message: "Email already registered" },
          { status: 409 }
        );
      }
      return NextResponse.json(
        { error: authResult.data?.message || "Registration failed" },
        { status: authResult.status }
      );
    }

    const user = authResult.data?.user;
    const token = authResult.data?.token;
    if (!user || !token) {
      return NextResponse.json({ error: "Registration failed" }, { status: 500 });
    }

    const response = NextResponse.json({
      user: { id: user.id, email: user.email, name: user.name },
    });

    setAuthCookies(response, token, { id: user.id, email: user.email, name: user.name }, request.headers.get('x-forwarded-proto') === 'https');

    // Non-blocking: send verification email in background so registration isn't delayed
    issueVerification({ id: user.id, email: user.email }).catch(err => {
      console.error('[Register] Failed to send verification email:', err);
    });

    return response;
  } catch (error: any) {
    console.error("Register error:", error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
