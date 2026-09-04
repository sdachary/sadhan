import { NextResponse } from "next/server";
import { getAuthUser } from '@/lib/auth/auth';
import { issueVerification } from '@/lib/email/verification';
import { checkAndIncrementDaily } from '@/lib/rates/rate-limit';

const RESEND_LIMIT = 5;

export async function POST(request: Request) {
  try {
    const user = await getAuthUser(request);
    if (!user || !user.email) {
      return NextResponse.json({ error: "UNAUTHORIZED", message: "Not authenticated" }, { status: 401 });
    }

    const rl = await checkAndIncrementDaily(`verify-resend:${user.email}`, RESEND_LIMIT);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "RATE_LIMITED", message: "You've sent too many verification emails today. Try again tomorrow." },
        { status: 429 }
      );
    }

    const result = await issueVerification({ id: user.id, email: user.email });
    if (!result.ok) {
      return NextResponse.json({ error: "SEND_FAILED", message: result.error || "Failed to send verification email" }, { status: 500 });
    }

    return NextResponse.json({ success: true, message: "Verification email sent" });
  } catch (error: any) {
    console.error("Send verification error:", error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}