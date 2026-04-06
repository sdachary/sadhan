import { NextResponse } from "next/server";

export const runtime = "edge";

export async function POST(request: Request) {
  try {
    return NextResponse.json({ 
      success: false, 
      error: "AI Evaluation is being migrated to Anthropic SDK for Cloudflare Edge. Currently unavailable." 
    }, { status: 503 });
  } catch (error) {
    return NextResponse.json({ success: false, error: "Failed to run career-ops" }, { status: 500 });
  }
}
