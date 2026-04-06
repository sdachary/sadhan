import { NextResponse } from "next/server";

export const runtime = "edge";

export async function POST(request: Request) {
  try {
    return NextResponse.json({ 
      error: "Local file uploads are not supported on Cloudflare Edge. Please set up an R2 Bucket 'unnati-resumes'." 
    }, { status: 501 });
  } catch (error) {
    console.error("Upload error:", error);
    return NextResponse.json({ error: "Upload failed" }, { status: 500 });
  }
}
