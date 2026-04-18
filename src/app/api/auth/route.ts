import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.SUPABASE_URL || "";
const supabaseKey = process.env.SUPABASE_ANON_KEY || "";

function getSupabaseClient() {
  return createClient(supabaseUrl, supabaseKey, {
    db: { schema: 'unnati' }
  });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { action } = body;

    const supabase = getSupabaseClient();

    if (action === "getUser") {
      const authHeader = request.headers.get("authorization");
      if (!authHeader?.startsWith("Bearer ")) {
        return NextResponse.json({ error: "No authorization" }, { status: 401 });
      }

      const token = authHeader.replace("Bearer ", "");
      const { data: { user }, error } = await supabase.auth.getUser(token);

      if (error || !user) {
        return NextResponse.json({ error: "Invalid token" }, { status: 401 });
      }

      return NextResponse.json({
        user: { id: user.id, email: user.email, name: user.user_metadata?.name }
      });
    }

    if (action === "signOut") {
      const authHeader = request.headers.get("authorization");
      if (authHeader?.startsWith("Bearer ")) {
        const token = authHeader.replace("Bearer ", "");
        await supabase.auth.signOut(token);
      }
      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });

  } catch (error: any) {
    console.error("Auth error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}