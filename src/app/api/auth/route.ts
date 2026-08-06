import { NextResponse } from "next/server";
import { signOut, getSession, isAllowedApp } from '@/lib/auth/better-auth';
export const runtime = "edge";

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
      if (token) await signOut(token).catch(() => {});
      const response = NextResponse.json({ success: true });
      response.cookies.set('sadhan_token', '', { path: '/', expires: new Date(0) });
      return response;
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });

  } catch (error: any) {
    console.error("Auth error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
