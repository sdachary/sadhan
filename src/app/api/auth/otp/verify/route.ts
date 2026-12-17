import { NextResponse } from "next/server";
import { verifyOtp } from '@/lib/auth/auth-passwordless';
import { setAuthCookies } from '@/lib/auth/cookies';
import { checkRedisRateLimit, getClientIp } from '@/lib/rates/redis-rate-limit';

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    // Honeypot: bots submit the hidden #website field — swallow without acting.
    if (typeof body.website === 'string' && body.website.length > 0) {
      return NextResponse.json({ user: { id: 'honeypot' }, message: 'Signed in' });
    }

    const rl = await checkRedisRateLimit(`otp-verify:ip:${getClientIp(request)}`, 10, 60_000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "RATE_LIMITED", message: "Too many attempts. Try again shortly." },
        { status: 429, headers: { 'Retry-After': String(rl.retryAfter ?? 60) } }
      );
    }

    const { email, code, name } = body;
    if (!email || !code) {
      return NextResponse.json({ error: "EMAIL_AND_CODE_REQUIRED", message: "Email and code required" }, { status: 400 });
    }

    const result = await verifyOtp(email, code, typeof name === 'string' ? name : undefined);
    if (!result.ok || !result.user || !result.token) {
      return NextResponse.json(
        { error: "INVALID_CODE", message: result.message || "That code is not right." },
        { status: result.status || 400 }
      );
    }

    const response = NextResponse.json({ user: result.user });
    setAuthCookies(response, result.token, result.user, request.headers.get('x-forwarded-proto') === 'https');
    return response;
  } catch (error: any) {
    console.error("OTP verify error:", error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
