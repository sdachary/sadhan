import { NextResponse } from "next/server";
import { signOutSession } from '@/lib/auth/auth-local';
import { getAuthUserByToken } from '@/lib/auth/auth';
import { clearAuthCookies } from '@/lib/auth/cookies';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { action, token } = body;

    if (action === "getUser") {
      const authHeader = request.headers.get("authorization");
      const t = authHeader?.startsWith("Bearer ") ? authHeader.substring(7) : token;
      if (!t) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

      const user = await getAuthUserByToken(t);
      if (!user) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

      return NextResponse.json({
        user: { id: user.id, email: user.email, name: user.name }
      });
    }

    if (action === "signOut") {
      const tokenFromCookie = request.headers.get('cookie')?.match(/(?:^|;\s*)sadhan_token=([^;]+)/)?.[1];
      const t = token || tokenFromCookie;
      if (t) await signOutSession(t);
      const response = NextResponse.json({ success: true });
      clearAuthCookies(response);
      return response;
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });

  } catch (error: any) {
    console.error("Auth error:", error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
