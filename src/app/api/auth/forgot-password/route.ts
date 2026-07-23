import { NextResponse } from "next/server";
import { forgotPassword } from '@/lib/auth/better-auth';
export const runtime = "edge";

export async function POST(request: Request) {
  try {
    const { email } = await request.json();
    if (!email) {
      return NextResponse.json({ error: "Email required" }, { status: 400 });
    }

    const origin = process.env.APP_URL || request.headers.get('origin') || 'https://unnati.pages.dev';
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
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
