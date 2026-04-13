import { NextResponse } from "next/server";
import { getSupabase } from "@/lib/supabase";
import { createClient } from "@supabase/supabase-js";

export const runtime = "edge";

function getAdminSupabase() {
  const supabaseUrl = process.env.SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_KEY;
  if (!supabaseUrl || !serviceKey) {
    return null;
  }
  return createClient(supabaseUrl, serviceKey);
}

function hashPassword(password: string): string {
  const encoder = new TextEncoder();
  const data = encoder.encode(password + "unnati_salt_2024");
  let hash = 0;
  for (let i = 0; i < data.length; i++) {
    const char = data[i];
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return Math.abs(hash).toString(16).padStart(16, '0');
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { action, email, password, name } = body;

    const supabase = getSupabase();
    const adminSupabase = getAdminSupabase();

    if (!supabase) {
      return NextResponse.json({ error: "Supabase not initialized" }, { status: 500 });
    }

    if (action === "signup") {
      if (!email || !password) {
        return NextResponse.json({ success: false, error: "Email and password are required" }, { status: 400 });
      }

      if (password.length < 6) {
        return NextResponse.json({ success: false, error: "Password must be at least 6 characters" }, { status: 400 });
      }

      const { data: existing } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('email', email)
        .single();

      if (existing) {
        return NextResponse.json({ success: false, error: "User already exists" }, { status: 400 });
      }

      const passwordHash = hashPassword(password);

      const { data, error } = await supabase
        .from('user_profiles')
        .insert({
          email,
          name: name || "",
          password_hash: passwordHash,
          preferences: {},
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        })
        .select()
        .single();

      if (error) throw error;

      return NextResponse.json({ 
        success: true, 
        user: { id: data.id, email: data.email, name: data.name },
        message: "User created successfully"
      });
    }

    if (action === "login") {
      if (!email || !password) {
        return NextResponse.json({ success: false, error: "Email and password are required" }, { status: 400 });
      }

      const { data: user, error } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('email', email)
        .single();

      if (error || !user) {
        return NextResponse.json({ success: false, error: "Invalid credentials" }, { status: 401 });
      }

      const passwordHash = hashPassword(password);
      if (user.password_hash !== passwordHash) {
        return NextResponse.json({ success: false, error: "Invalid credentials" }, { status: 401 });
      }

      const sessionToken = `${user.id}:${Date.now()}:${Math.random().toString(36).slice(2)}`;

      await supabase
        .from('user_profiles')
        .update({ 
          preferences: { ...user.preferences, session_token: sessionToken },
          updated_at: new Date().toISOString() 
        })
        .eq('id', user.id);

      return NextResponse.json({ 
        success: true, 
        user: { id: user.id, email: user.email, name: user.name },
        session: sessionToken
      });
    }

    if (action === "verify") {
      const authHeader = request.headers.get("authorization");
      if (!authHeader) {
        return NextResponse.json({ success: false, error: "No authorization header" }, { status: 401 });
      }

      const token = authHeader.replace('Bearer ', '');
      const [userId, timestamp, random] = token.split(':');

      if (!userId || !timestamp || !random) {
        return NextResponse.json({ success: false, error: "Invalid token format" }, { status: 401 });
      }

      const { data: user, error } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (error || !user) {
        return NextResponse.json({ success: false, error: "User not found" }, { status: 401 });
      }

      return NextResponse.json({ 
        success: true, 
        user: { id: user.id, email: user.email, name: user.name }
      });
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