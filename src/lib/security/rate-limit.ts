import { getSupabase } from '@/lib/db/supabase';

interface RateLimitConfig {
  max: number;
  window: number;
}

export const RATE_LIMITS: Record<string, RateLimitConfig> = {
  api: { max: 100, window: 60 },
  upload: { max: 10, window: 3600 },
};

export async function rateLimit(ip: string, action: string): Promise<{ allowed: boolean; remaining: number }> {
  const key = `${ip}:${action}`;
  const config = RATE_LIMITS[action] ?? RATE_LIMITS.api;
  const now = Date.now();
  const windowStart = now - (config.window * 1000);

  const supabase = getSupabase();
  if (!supabase) {
    return { allowed: true, remaining: config.max };
  }

  try {
    const { data: existing } = await supabase
      .from('rate_limits')
      .select('*')
      .eq('key', key)
      .gte('reset_at', new Date(windowStart).toISOString())
      .single();

    if (existing) {
      if (existing.count >= config.max) {
        return { allowed: false, remaining: 0 };
      }

      await supabase
        .from('rate_limits')
        .update({ count: existing.count + 1 })
        .eq('key', key);

      return { allowed: true, remaining: config.max - existing.count - 1 };
    }

    const resetAt = new Date(now + config.window * 1000).toISOString();
    await supabase
      .from('rate_limits')
      .insert({
        key,
        count: 1,
        reset_at: resetAt
      });

    return { allowed: true, remaining: config.max - 1 };
  } catch (error) {
    console.error("Rate limit error:", error);
    return { allowed: true, remaining: config.max };
  }
}