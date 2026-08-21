import { NextResponse } from "next/server";
import { signIn, isAllowedApp } from '@/lib/auth/better-auth';
export const runtime = "edge";

export async function POST(request: Request) {
  try {
    const { email, password } = await request.json();
    if (!email || !password) {
      return NextResponse.json({ error: "Email and password required" }, { status: 400 });
    }

    const baRes = await signIn(email, password);
    if (!baRes.ok) {
      return NextResponse.json(
        { error: "UNAUTHORIZED", message: baRes.data?.message || baRes.data?.error?.message || "Invalid email or password" },
        { status: 401 }
      );
    }

    const user = baRes.data?.user;
    if (!isAllowedApp(user)) {
      return NextResponse.json(
        { error: "UNAUTHORIZED", message: "Access denied: this account is not registered with sadhan." },
        { status: 401 }
      );
    }
    const token = baRes.data?.token;
    if (!user || !token) {
      return NextResponse.json({ error: "Authentication failed" }, { status: 500 });
    }

    const response = NextResponse.json({
      token,
      user: { id: user.id, email: user.email, name: user.name },
    });

    response.cookies.set('sadhan_token', token, {
      path: '/',
      maxAge: 7 * 86400,
      sameSite: 'lax',
      secure: request.headers.get('x-forwarded-proto') === 'https',
    });

    return response;
  } catch (error: any) {
    console.error("Login error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
