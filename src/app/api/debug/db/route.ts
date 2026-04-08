import { NextResponse } from "next/server";
import { testDatabaseConnection } from "@/lib/db-test";

function checkEnvironment() {
  const vars = [
    'SUPABASE_URL', 'SUPABASE_ANON_KEY', 'SUPABASE_SERVICE_ROLE_KEY',
    'R2_ACCOUNT_ID', 'R2_ACCESS_KEY_ID', 'R2_SECRET_ACCESS_KEY',
    'GROQ_API_KEY', 'OPENROUTER_API_KEY', 'WORKERS_AI_ACCOUNT_ID',
    'WORKERS_AI_API_TOKEN', 'ADZUNA_APP_ID', 'ADZUNA_APP_KEY'
  ];
  const status: Record<string, 'set' | 'missing'> = {};
  for (const v of vars) {
    status[v] = process.env[v] ? 'set' : 'missing';
  }
  return status;
}

export const runtime = "edge";

export async function GET() {
  try {
    const dbStatus = await testDatabaseConnection();
    const envStatus = checkEnvironment();
    
    return NextResponse.json({
      dbStatus,
      envStatus,
      timestamp: new Date().toISOString()
    });
  } catch (error: any) {
    return NextResponse.json({
      success: false,
      error: error.message,
      timestamp: new Date().toISOString()
    }, { status: 500 });
  }
}
