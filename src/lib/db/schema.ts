import { getSupabase } from '@/lib/db/supabase';
import manifest from '../../../db/migrations/version.json';

// The deploy pipeline ships code only — it never runs migrations. The DB
// records the schema version it is on (sadhan.schema_meta, written by
// db/migrations/*.sql) and this build declares the version it needs
// (db/migrations/version.json). When the DB is behind, /api/health answers
// 503, so the deploy's health gate blocks the release and the operator gets
// told which migration to apply.
export const REQUIRED_SCHEMA_VERSION = manifest.schemaVersion;

export interface SchemaStatus {
  ok: boolean;
  required: number;
  current: number | null;
  pending: string[];
  error?: string;
}

// Migrations the DB has not seen yet. current=null means "unknown" (the
// table is missing or PostgREST is unreachable), so everything is pending.
export function pendingMigrations(current: number | null): string[] {
  const from = current ?? 0;
  return manifest.migrations.filter((m) => m.version > from).map((m) => m.file);
}

export async function getSchemaStatus(): Promise<SchemaStatus> {
  const supabase = getSupabase();
  if (!supabase) {
    return {
      ok: false,
      required: REQUIRED_SCHEMA_VERSION,
      current: null,
      pending: pendingMigrations(null),
      error: 'supabase client unavailable',
    };
  }

  const { data, error } = await supabase
    .from('schema_meta')
    .select('value')
    .eq('key', 'schema_version')
    .maybeSingle();

  if (error) {
    // Table missing (PostgREST PGRST205) or PostgREST unreachable: the DB is
    // at version 0 as far as we can tell, so every migration is pending.
    return {
      ok: false,
      required: REQUIRED_SCHEMA_VERSION,
      current: null,
      pending: pendingMigrations(null),
      error: error.message,
    };
  }

  const current = Number(data?.value ?? 0);
  return {
    ok: current >= REQUIRED_SCHEMA_VERSION,
    required: REQUIRED_SCHEMA_VERSION,
    current,
    pending: pendingMigrations(current),
  };
}
