import { NextResponse } from "next/server";
import { resetPassword } from '@/lib/auth/auth-local';

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const authHeader = request.headers.get("authorization");
    const token = authHeader?.startsWith("Bearer ")
      ? authHeader.substring(7)
      : (typeof body.token === 'string' ? body.token : null);

    if (!token) {
      return NextResponse.json({ error: "Reset token required" }, { status: 400 });
    }

    const { newPassword } = body;
    if (!newPassword || newPassword.length < 8) {
      return NextResponse.json({ error: "Password must be at least 8 characters" }, { status: 400 });
    }

    const authResult = await resetPassword(token, newPassword);
    if (!authResult.ok) {
      return NextResponse.json(
        { error: authResult.data?.message || "Failed to reset password" },
        { status: authResult.status }
      );
    }

    return NextResponse.json({ success: true, message: "Password updated successfully" });
  } catch (error: any) {
    console.error("Reset password error:", error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
