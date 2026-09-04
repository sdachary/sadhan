import { NextResponse } from "next/server";
import { signOut, getSession, isAllowedApp } from '@/lib/auth/better-auth';
import { clearAuthCookies } from '@/lib/auth/cookies';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { action, token } = body;

    if (action === "getUser") {
      const authHeader = request.headers.get("authorization");
      const t = authHeader?.startsWith("Bearer ") ? authHeader.substring(7) : token;
      if (!t) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

      const baRes = await getSession(t);
      if (!baRes.ok) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
      if (!isAllowedApp(baRes.data?.user)) {
        return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
      }

      return NextResponse.json({
        user: { id: baRes.data?.user?.id, email: baRes.data?.user?.email, name: baRes.data?.user?.name }
      });
    }

    if (action === "signOut") {
      const tokenFromCookie = request.headers.get('cookie')?.match(/sadhan_token=([^;]+)/)?.[1];
      const t = token || tokenFromCookie;
      if (t) await signOut(t).catch(() => {});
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
