import { createClient } from "@supabase/supabase-js";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
let supabaseInstance: any = null;

function getSupabaseUrl(): string {
  return process.env.SUPABASE_URL || "";
}

function getSupabaseKey(): string {
  return process.env.SUPABASE_ANON_KEY || "";
}

// Lazy initialization to handle build-time missing env vars
// Using explicit any to avoid schema-related TypeScript issues with Supabase client
export function getSupabase(): any {
  if (supabaseInstance) return supabaseInstance;
  
  const url = getSupabaseUrl();
  const key = getSupabaseKey();
  
  if (!url || !url.startsWith('http')) {
    return null;
  }
  
  if (!key) {
    console.warn('SUPABASE_ANON_KEY not set - Supabase will not be available');
    return null;
  }
  
  try {
    supabaseInstance = createClient(url, key);
    return supabaseInstance;
  } catch (error) {
    console.error('Failed to initialize Supabase:', error);
    return null;
  }
}

// For backward compatibility - returns null if not initialized
export const supabase = typeof window !== 'undefined' ? null : getSupabase();