import { NextResponse } from "next/server";
import { requestMagicLink } from '@/lib/auth/auth-passwordless';
import { checkRedisRateLimit, getClientIp } from '@/lib/rates/redis-rate-limit';

// Always the same answer, so this cannot be used to discover accounts.
export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    // Honeypot: bots submit the hidden #website field — swallow without acting.
    if (typeof body.website === 'string' && body.website.length > 0) {
      return NextResponse.json({ success: true, message: 'If the address is valid, a sign-in link is on its way.' });
    }

    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    if (!email) {
      return NextResponse.json({ error: "EMAIL_REQUIRED", message: "Email required" }, { status: 400 });
    }

    const ipLimit = await checkRedisRateLimit(`magic-link:ip:${getClientIp(request)}`, 5, 60_000);
    const emailLimit = await checkRedisRateLimit(`magic-link:email:${email}`, 3, 60 * 60_000);
    if (!ipLimit.allowed || !emailLimit.allowed) {
      return NextResponse.json(
        { error: "RATE_LIMITED", message: "Too many links requested. Try again shortly." },
        { status: 429, headers: { 'Retry-After': String(ipLimit.retryAfter ?? emailLimit.retryAfter ?? 60) } }
      );
    }

    const result = await requestMagicLink(email);
    if (!result.ok) {
      return NextResponse.json(
        { error: "SEND_FAILED", message: result.message || "Failed to send the link" },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true, message: 'If the address is valid, a sign-in link is on its way.' });
  } catch (error: any) {
    console.error("Magic link request error:", error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
