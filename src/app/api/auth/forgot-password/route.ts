import { NextResponse } from "next/server";
import { forgotPassword } from '@/lib/auth/better-auth';

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    // Honeypot: bots submit the hidden #website field — swallow without acting.
    if (typeof body.website === 'string' && body.website.length > 0) {
      return NextResponse.json({ success: true, message: "Reset link sent if account exists" });
    }
    const { email } = body;
    if (!email) {
      return NextResponse.json({ error: "Email required" }, { status: 400 });
    }

    const origin = process.env.SADHAN_APP_URL || request.headers.get('origin') || 'https://sadhan.vayalabs.in';
    const baRes = await forgotPassword(email, `${origin}/reset-password`);

    if (!baRes.ok) {
      return NextResponse.json(
        { error: baRes.data?.message || baRes.data?.error?.message || "Failed to send reset email" },
        { status: 400 }
      );
    }

    return NextResponse.json({ success: true, message: "Reset link sent if account exists" });
  } catch (error: any) {
    console.error("Forgot password error:", error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
