import { createClient } from "@supabase/supabase-js";

let supabaseInstance: ReturnType<typeof createClient> | null = null;

function getSupabaseUrl(): string {
  return process.env.SUPABASE_URL || "";
}

function getSupabaseKey(): string {
  return process.env.SUPABASE_ANON_KEY || "";
}

// Lazy initialization to handle build-time missing env vars
export function getSupabase(): ReturnType<typeof createClient> | null {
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
    // @ts-expect-error - Supabase schema config causes type conflicts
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
