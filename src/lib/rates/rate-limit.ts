import { getSupabase } from '@/lib/db/supabase';

export async function checkAndIncrementDaily(key: string, limit: number): Promise<{
  allowed: boolean;
  remaining: number;
}> {
  const supabase = getSupabase();
  if (!supabase) return { allowed: false, remaining: 0 };

  const today = new Date();
  const dayKey = today.toISOString().slice(0, 10);
  const fullKey = `${key}:${dayKey}`;
  const reset_at = new Date(today.getTime() + 24 * 3600 * 1000).toISOString();

  const { data: existing } = await supabase
    .from('rate_limits')
    .select('count, reset_at')
    .eq('key', fullKey)
    .single();

  const count = existing?.count ?? 0;
  if (count >= limit) {
    return { allowed: false, remaining: 0 };
  }

  if (existing) {
    await supabase
      .from('rate_limits')
      .update({ count: count + 1 })
      .eq('key', fullKey);
  } else {
    await supabase
      .from('rate_limits')
      .insert({ key: fullKey, count: 1, reset_at });
  }

  return { allowed: true, remaining: limit - count };
}