import { NextResponse } from "next/server";
import { getSupabase } from "@/lib/supabase";

export const runtime = "edge";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { action, email, name } = body;

    const supabase = getSupabase();
  if (!supabase) {
      return NextResponse.json({ error: "Supabase not initialized" }, { status: 500 });
    }

    if (action === "signup") {
      if (!email) {
        return NextResponse.json({ success: false, error: "Email is required" }, { status: 400 });
      }

      const { data: existing } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('email', email)
        .single();

      if (existing) {
        return NextResponse.json({ success: true, user: existing, message: "User already exists" });
      }

      const { data, error } = await supabase
        .from('user_profiles')
        .insert({
          email,
          name: name || "",
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        })
        .select()
        .single();

      if (error) throw error;

      return NextResponse.json({ success: true, user: data });
    }

    if (action === "login") {
      if (!email) {
        return NextResponse.json({ success: false, error: "Email is required" }, { status: 400 });
      }

      const { data, error } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('email', email)
        .single();

      if (error) {
        if (error.code === 'PGRST116') {
          const { data: newUser, error: createError } = await supabase
            .from('user_profiles')
            .insert({
              email,
              name: "",
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString()
            })
            .select()
            .single();

          if (createError) throw createError;
          return NextResponse.json({ success: true, user: newUser, created: true });
        }
        throw error;
      }

      return NextResponse.json({ success: true, user: data });
    }

    if (action === "logout") {
      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ success: false, error: "Invalid action" }, { status: 400 });

  } catch (error: any) {
    console.error("Auth error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}