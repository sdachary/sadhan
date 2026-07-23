import { NextResponse } from "next/server";
import { resetPassword } from '@/lib/auth/better-auth';
export const runtime = "edge";

export async function POST(request: Request) {
  try {
    const authHeader = request.headers.get("authorization");
    const token = authHeader?.startsWith("Bearer ") ? authHeader.substring(7) : null;

    if (!token) {
      return NextResponse.json({ error: "Reset token required" }, { status: 400 });
    }

    const { newPassword } = await request.json();
    if (!newPassword || newPassword.length < 8) {
      return NextResponse.json({ error: "Password must be at least 8 characters" }, { status: 400 });
    }

    const baRes = await resetPassword(token, newPassword);
    if (!baRes.ok) {
      return NextResponse.json(
        { error: baRes.data?.message || baRes.data?.error?.message || "Failed to reset password" },
        { status: 400 }
      );
    }

    return NextResponse.json({ success: true, message: "Password updated successfully" });
  } catch (error: any) {
    console.error("Reset password error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
