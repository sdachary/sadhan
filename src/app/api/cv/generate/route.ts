import { NextRequest, NextResponse } from 'next/server';
import { requireAuth, AuthError } from '@/lib/auth/auth';


export async function POST(request: NextRequest) {
  try {
    const user = await requireAuth(request);
    const body = await request.json();
    const { options } = body;

    const { getCareerOpsConfig } = await import('@/lib/career-ops/config');
    const config = getCareerOpsConfig(user.id);

    if (!config) {
      return NextResponse.json(
        { error: 'No career config found. Please set up your profile first.' },
        { status: 400 }
      );
    }

    const { generateCV } = await import('@/lib/career-ops/cv');
    const cvBuffer = await generateCV(config, options || {});
    const cvString = cvBuffer.toString('utf-8');

    return new NextResponse(cvString, {
      headers: {
        'Content-Type': 'text/html',
        'Content-Disposition': 'attachment; filename="cv.html"',
      },
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    console.error('CV Generate API error:', error);
    return NextResponse.json(
      { error: 'Failed to generate CV', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}