import { NextResponse } from "next/server";
import { signUp } from '@/lib/auth/better-auth';
export const runtime = "edge";

export async function POST(request: Request) {
  try {
    const { email, password, name } = await request.json();
    if (!email || !password) {
      return NextResponse.json({ error: "Email and password required" }, { status: 400 });
    }

    const baRes = await signUp(email, password, name);
    if (!baRes.ok) {
      if (baRes.status === 409) {
        return NextResponse.json(
          { error: "CONFLICT", message: "Email already registered" },
          { status: 409 }
        );
      }
      return NextResponse.json(
        { error: baRes.data?.message || baRes.data?.error?.message || "Registration failed" },
        { status: 400 }
      );
    }

    const user = baRes.data?.user;
    const token = baRes.data?.token;
    if (!user || !token) {
      return NextResponse.json({ error: "Registration failed" }, { status: 500 });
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
    console.error("Register error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
