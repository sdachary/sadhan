import { createClient, SupabaseClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.SUPABASE_URL || "";
const supabaseKey = process.env.SUPABASE_ANON_KEY || "";

export function getSupabase() {
  if (!supabaseUrl || !supabaseKey) {
    return null;
  }
  return createClient(supabaseUrl, supabaseKey, {
    db: { schema: 'unnati' }
  });
}

export const supabase = typeof window !== 'undefined' ? null : getSupabase();

let client: SupabaseClient | null = null;

export function getSupabaseClient() {
  if (client) return client;
  
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  
  if (!url || !key) return null;
  
  client = createClient(url, key, {
    auth: { flowType: "pkce" }
  });
  
  return client;
}

export async function getAuthHeader(): Promise<HeadersInit> {
  const supabase = getSupabaseClient();
  if (!supabase) return {};
  
  const { data: { session } } = await supabase.auth.getSession();
  if (session?.access_token) {
    return { "Authorization": `Bearer ${session.access_token}` };
  }
  return {};
}

export async function getSession() {
  const client = getSupabaseClient();
  if (!client) return null;
  const { data: { session } } = await client.auth.getSession();
  return session;
}