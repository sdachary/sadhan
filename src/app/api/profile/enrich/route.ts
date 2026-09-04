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
    console.error('[ProfileEnrich] Error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to enrich profile' },
      { status: 500 }
    );
  }
}
