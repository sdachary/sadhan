import { createClient } from "@supabase/supabase-js";

let supabaseInstance = null;

function getSupabaseUrl(): string {
  return process.env.SUPABASE_URL || "";
}

function getSupabaseKey(): string {
  return process.env.SUPABASE_ANON_KEY || "";
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnySupabaseClient = any;

// Lazy initialization to handle build-time missing env vars
export function getSupabase(): AnySupabaseClient {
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
    supabaseInstance = createClient(url, key, {
      db: {
        schema: 'unnati'
      }
    });
    return supabaseInstance;
  } catch (error) {
    console.error('Failed to initialize Supabase:', error);
    return null;
  }
}

// For backward compatibility - returns null if not initialized
export const supabase = typeof window !== 'undefined' ? null : getSupabase();
