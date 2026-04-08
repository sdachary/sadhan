import { NextResponse } from "next/server";
import { testDatabaseConnection } from "@/lib/db-test";

export const runtime = "edge";

export async function GET() {
  try {
    const status = await testDatabaseConnection();
    
    return NextResponse.json({
      success: status.connected,
      status,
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
