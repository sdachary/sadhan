import { createClient, SupabaseClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.SUPABASE_URL || "";
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || "";

// All sadhan DB access is server-side (Next API routes on oradb). Auth is
// Better-Auth (opaque session tokens — NOT GoTrue JWTs), so PostgREST cannot
// resolve auth.uid()/role: sending the BA token as a Bearer returns PGRST301.
// Ownership is enforced in code: every user-data route filters
// .eq('user_id'/'id', user.id) after Better-Auth verify. So the consistent
// model (same as chitragupta) is ONE RLS-bypassing service-role client for all
// server queries, plus anon/authenticated grants revoked at the DB — direct
// PostgREST access with an anon key returns nothing.
export function createAdminClient() {
  if (!supabaseUrl || !serviceRoleKey) {
    return null;
  }
  return createClient(supabaseUrl, serviceRoleKey, {
    db: { schema: 'sadhan' },
    auth: { persistSession: false, autoRefreshToken: false }
  });
}

// ponytail: RLS bypass via service-role. Safe only because every caller scopes
// by user.id (verified across all src/app/api routes). job_listings public read
// goes through the anon client (getSupabasePublic()).
export function getSupabase() {
  return createAdminClient();
}

// Same as getSupabase(). accessToken kept for call-site compatibility (was a
// GoTrue JWT pre-Better-Auth; now ignored — identity via Better-Auth verify).
export function getSupabaseForUser(_accessToken: string) {
  return createAdminClient();
}

export function getSupabaseServiceRole() {
  return createAdminClient();
}

// Public cache data only (job_listings). Uses the anon key; RLS allows anon
// SELECT on job_listings (grant retained). Never used for user data.
export function getSupabasePublic() {
  const supabaseKey = process.env.SUPABASE_ANON_KEY || "";
  if (!supabaseUrl || !supabaseKey) {
    return null;
  }
  return createClient(supabaseUrl, supabaseKey, {
    db: { schema: 'sadhan' }
  });
}

export const supabase = typeof window !== 'undefined' ? null : getSupabase();
