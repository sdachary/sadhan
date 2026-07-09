import { NextResponse } from "next/server";
import { getSupabase } from '@/lib/db/supabase';
import { getAuthUser } from '@/lib/auth/auth';
export const runtime = "edge";

export async function POST(request: Request) {
  try {
    const user = await getAuthUser(request);
    if (!user) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json().catch(() => ({}));
    if (!body.confirmed) {
      return NextResponse.json(
        { success: false, error: "Please confirm account deletion" },
        { status: 400 }
      );
    }

    const supabase = getSupabase();
    if (!supabase) {
      return NextResponse.json({ success: false, error: "Supabase not configured" }, { status: 500 });
    }

    const { error: delError } = await supabase.rpc("delete_user_account", {
      p_user_id: user.id,
    });

    if (delError) {
      if (delError.message.includes("function") && delError.message.includes("not found")) {
        return await cascadeDelete(supabase, user.id);
      }
      return NextResponse.json({ success: false, error: delError.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, message: "Account deleted permanently" });
  } catch (error: any) {
    console.error("[Account Delete] Error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to delete account" },
      { status: 500 }
    );
  }
}

async function cascadeDelete(supabase: any, userId: string) {
  const tables = [
    "notifications", "activities", "ai_cache", "applications",
    "application_documents", "portal_credentials", "approval_queue",
    "consent_records", "user_ai_settings",
  ];
  for (const table of tables) {
    await supabase.from(table).delete().eq("user_id", userId);
  }
  await supabase.from("job_listings").delete().eq("user_id", userId);
  await supabase.from("user_ai_settings").delete().eq("user_id", userId);
  const { error } = await supabase.from("user_profiles").delete().eq("id", userId);
  if (error) throw error;
  return NextResponse.json({ success: true, message: "Account deleted permanently" });
}
