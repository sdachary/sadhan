import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const runtime = 'edge';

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
      const { data: { user }, error } = await supabase.auth.getUser();

      if (error || !user) {
        return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
      }

      return NextResponse.json({
        user: { id: user.id, email: user.email, name: user.user_metadata?.name }
      });
    }

    if (action === "signOut") {
      await supabase.auth.signOut();
      const response = NextResponse.json({ success: true });
      response.cookies.set('sb-access-token', '', { path: '/', expires: new Date(0) });
      return response;
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });

  } catch (error: any) {
    console.error("Auth error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}