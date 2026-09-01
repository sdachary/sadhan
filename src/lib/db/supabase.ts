import { createClient, SupabaseClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.SUPABASE_URL || "";
const supabaseKey = process.env.SUPABASE_ANON_KEY || "";

export function getSupabase() {
  if (!supabaseUrl || !supabaseKey) {
    return null;
  }
  return createClient(supabaseUrl, supabaseKey, {
    db: { schema: 'sadhan' }
  });
}

export function getSupabaseForUser(accessToken: string) {
  if (!supabaseUrl || !supabaseKey) {
    return null;
  }
  return createClient(supabaseUrl, supabaseKey, {
    db: { schema: 'sadhan' },
    global: {
      headers: { Authorization: `Bearer ${accessToken}` }
    }
  });
}

export const supabase = typeof window !== 'undefined' ? null : getSupabase();

export function getAuthHeader(): HeadersInit {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('sadhan_token');
    if (token) return { Authorization: `Bearer ${token}` };
  }
  return {};
}
