import { NextResponse } from 'next/server';
import { enrichProfile } from '@/lib/profile/enrichment';
export const runtime = "edge";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { githubUsername, githubToken } = body;

    if (!githubUsername) {
      return NextResponse.json(
        { error: 'githubUsername is required' },
        { status: 400 }
      );
    }

    const result = await enrichProfile(githubUsername, githubToken || undefined);

    return NextResponse.json({ success: true, data: result });
  } catch (error: any) {
    const message = error.message || 'Failed to enrich profile';
    console.error('[ProfileEnrich] Error:', message);
    const statusCode = message.includes('not found') ? 404 : message.includes('rate limit') ? 429 : 500;
    return NextResponse.json(
      { success: false, error: message },
      { status: statusCode }
    );
  }
}
