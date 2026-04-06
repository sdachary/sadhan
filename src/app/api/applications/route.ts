import { NextResponse } from "next/server";

export const runtime = "edge";

export async function GET() {
  return NextResponse.json([
    { id: "1", companyName: "Example Co", jobTitle: "Software Engineer", status: "Applied", appliedAt: new Date().toISOString() }
  ]);
}

export async function POST(request: Request) {
  return NextResponse.json({ success: false, error: "Database connectivity is being shifted to Supabase Edge Client. Currently unavailable." }, { status: 503 });
}
