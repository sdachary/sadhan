import { NextResponse } from "next/server";
import { requestPasswordReset } from '@/lib/auth/auth-local';
import { checkRedisRateLimit, getClientIp } from '@/lib/rates/redis-rate-limit';

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    // Honeypot: bots submit the hidden #website field — swallow without acting.
    if (typeof body.website === 'string' && body.website.length > 0) {
      return NextResponse.json({ success: true, message: "Reset link sent if account exists" });
    }
    const { email } = body;
    if (!email || typeof email !== 'string' || email.length > 254) {
      return NextResponse.json({ error: "Valid email required" }, { status: 400 });
    }
    const normalizedEmail = email.trim().toLowerCase();

    const ipLimit = await checkRedisRateLimit(`forgot-password:ip:${getClientIp(request)}`, 5, 60_000);
    const emailLimit = await checkRedisRateLimit(`forgot-password:email:${normalizedEmail}`, 3, 60 * 60_000);
    if (!ipLimit.allowed || !emailLimit.allowed) {
      return NextResponse.json(
        { error: "RATE_LIMITED", message: "Too many reset requests. Try again shortly." },
        { status: 429, headers: { 'Retry-After': String(ipLimit.retryAfter ?? emailLimit.retryAfter ?? 60) } }
      );
    }

    // Never build a password-reset link from a caller-controlled Origin.
    const origin = process.env.SADHAN_APP_URL || 'https://sadhan.vayalabs.in';
    const authResult = await requestPasswordReset(email, origin);
    if (!authResult.ok) {
      return NextResponse.json(
        { error: authResult.data?.message || "Failed to send reset email" },
        { status: authResult.status }
      );
    }

    // Always the same answer, so this cannot be used to discover accounts.
    return NextResponse.json({ success: true, message: "Reset link sent if account exists" });
  } catch (error: any) {
    console.error("Forgot password error:", error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
