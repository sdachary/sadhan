import { getSupabase } from '@/lib/db/supabase';

export async function requireConsent(userId: string, ...features: string[]): Promise<{ ok: boolean; missing: string[] }> {
  const supabase = getSupabase();
  if (!supabase) return { ok: true, missing: [] };

  const { data } = await supabase
    .from('consent_records')
    .select('feature, granted, revoked_at, granted_at')
    .eq('user_id', userId)
    .in('feature', features)
    .order('granted_at', { ascending: false });

  if (!data) {
    return { ok: features.length === 0, missing: features };
  }

  const missing: string[] = [];
  for (const feature of features) {
    const record = data.find(r => r.feature === feature);
    const active = record && record.granted && !record.revoked_at;
    if (!active) {
      missing.push(feature);
    }
  }

  return { ok: missing.length === 0, missing };
}
