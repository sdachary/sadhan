import { NextRequest, NextResponse } from "next/server";
import { getCache, setCache, clearUserCache } from "@/lib/ai-cache";
import { getSupabase } from "@/lib/supabase";

export const runtime = "edge";

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const key = searchParams.get("key");

  if (!key) {
    return NextResponse.json({ error: "Missing 'key' query param" }, { status: 400 });
  }

  const userId = request.headers.get("x-user-id");
  if (!userId) {
    return NextResponse.json({ error: "Missing user ID" }, { status: 401 });
  }

  const cached = await getCache(userId, key);
  if (!cached) {
    return NextResponse.json({ cached: false });
  }

  return NextResponse.json({ cached: true, content: cached });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { user_id, key, content, expires_in_hours } = body;

    if (!user_id || !key || content === undefined) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    await setCache(user_id, key, content, expires_in_hours);

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const userId = searchParams.get("user_id");
  const key = searchParams.get("key");

  if (!userId) {
    return NextResponse.json({ error: "Missing 'user_id' query param" }, { status: 400 });
  }

  if (key) {
    const supabase = getSupabase();
    if (!supabase) return NextResponse.json({ error: "DB not available" }, { status: 500 });
    
    await supabase
      .from("AiCache")
      .delete()
      .eq("user_id", userId)
      .eq("cache_key", key);
    
    return NextResponse.json({ success: true, deleted: 1 });
  }

  await clearUserCache(userId);
  return NextResponse.json({ success: true });
}