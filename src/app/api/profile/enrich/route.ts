import { NextResponse } from 'next/server';
import { enrichProfile } from '@/lib/profile/enrichment';
import { requireAuth, AuthError } from '@/lib/auth/auth';

export async function POST(request: Request) {
  try {
    const user = await requireAuth(request);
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
    if (error instanceof AuthError) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const message = error.message || 'Failed to enrich profile';
    console.error('[ProfileEnrich] Error:', message);
    const statusCode = message.includes('not found') ? 404 : message.includes('rate limit') ? 429 : 500;
    return NextResponse.json(
      { success: false, error: message },
      { status: statusCode }
    );
  }
}
