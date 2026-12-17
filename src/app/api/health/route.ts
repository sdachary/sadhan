import { getSchemaStatus } from '@/lib/db/schema';

export async function GET() {
  const envCheck = {
    SUPABASE_URL: process.env.SUPABASE_URL ? 'set' : 'missing',
    SUPABASE_ANON_KEY: process.env.SUPABASE_ANON_KEY ? 'set' : 'missing',
    SADHAN_APP_URL: process.env.SADHAN_APP_URL ? 'set' : 'missing',
  };

  // The deploy ships code only, so this is where a missing migration shows
  // up: the DB reports the schema version it is on, this build reports the
  // one it needs. Behind => 503 => the deploy's health gate blocks the
  // release instead of shipping code against a schema that does not exist.
  const schema = await getSchemaStatus();

  return Response.json(
    {
      status: schema.ok ? 'ok' : 'degraded',
      timestamp: new Date().toISOString(),
      version: process.env.VERSION || '1.0.0',
      env: envCheck,
      schema: { required: schema.required, current: schema.current, ok: schema.ok },
    },
    { status: schema.ok ? 200 : 503 }
  );
}
