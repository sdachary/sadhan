export const runtime = "edge";

export async function GET() {
  const envCheck = {
    SUPABASE_URL: process.env.SUPABASE_URL ? "set" : "missing",
    SUPABASE_ANON_KEY: process.env.SUPABASE_ANON_KEY ? "set" : "missing",
    NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL ? "set" : "missing",
  };
  
  return Response.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    version: process.env.VERSION || '1.0.0',
    env: envCheck
  });
}
