import { NextResponse } from "next/server";
import { getSupabase } from '@/lib/db/supabase';
import { getAuthUser } from '@/lib/auth/auth';

export async function GET(request: Request) {
  try {
    const user = await getAuthUser(request);
    if (!user) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const supabase = getSupabase();
    if (!supabase) {
      return NextResponse.json({ success: false, error: "Supabase not configured" }, { status: 500 });
    }

    // Gather every user-scoped table (mirrors the cascade in account/delete).
    const regular = [
      "notifications", "activities", "ai_cache",
      "approval_queue", "consent_records",
      "user_ai_settings", "job_listings",
    ];

    const data: Record<string, unknown> = { user_id: user.id, email: user.email, exported_at: new Date().toISOString() };

    const { data: apps, error: appsErr } = await supabase
      .from("applications").select("*").eq("user_id", user.id);
    if (appsErr) console.warn(`[Export] applications: ${appsErr.message}`);
    data.applications = apps || [];

    const appIds = (apps || []).map((a: any) => a.id);
    if (appIds.length > 0) {
      const { data: appDocs, error: appDocsErr } = await supabase
        .from("application_documents").select("*").in("application_id", appIds);
      if (!appDocsErr) data.application_documents = appDocs || [];
      if (appDocsErr) console.warn("[Export] application_documents:", appDocsErr.message);
    } else {
      data.application_documents = [];
    }

    for (const table of regular) {
      const { data: rows, error } = await supabase.from(table).select("*").eq("user_id", user.id);
      if (error) {
        console.warn(`[Export] ${table}: ${error.message}`);
        continue;
      }
      data[table] = rows || [];
    }

    const { data: profile, error: profileErr } = await supabase
      .from("user_profiles").select("*").eq("id", user.id);
    if (!profileErr) data.user_profiles = profile || [];

    // portal_credentials may link by user_id (delete cascade uses it) — include same selector.
    const { data: portalCreds, error: portalErr } = await supabase
      .from("portal_credentials").select("*").eq("user_id", user.id);
    if (!portalErr) data.portal_credentials = portalCreds || [];

    return NextResponse.json({ success: true, data });
  } catch (error: any) {
    console.error("[Account Export] Error:", error);
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  return GET(request);
}