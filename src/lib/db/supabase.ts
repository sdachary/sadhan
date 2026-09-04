import { createClient, SupabaseClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.SUPABASE_URL || "";
const supabaseKey = process.env.SUPABASE_ANON_KEY || "";
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || "";

export function getSupabase() {
  if (!supabaseUrl || !supabaseKey) {
    return null;
  }
  return createClient(supabaseUrl, supabaseKey, {
    db: { schema: 'sadhan' }
  });
}

// ponytail: service-role client bypasses RLS. Only for machine-to-machine endpoints
// (scan/claim, scan/report) that authenticate via runner token and need cross-user
// access to scan_jobs / compute_runners. Never expose to the client.
export function getSupabaseServiceRole() {
  if (!supabaseUrl || !serviceRoleKey) {
    return null;
  }
  return createClient(supabaseUrl, serviceRoleKey, {
    db: { schema: 'sadhan' },
    auth: { persistSession: false, autoRefreshToken: false }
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
