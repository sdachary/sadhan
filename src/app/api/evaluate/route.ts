import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'edge';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { jobUrl, jobDescription, userId } = body;

    if (!jobDescription) {
      return NextResponse.json(
        { error: 'jobDescription is required' },
        { status: 400 }
      );
    }

    const { getCareerOpsConfig } = await import('@/lib/career-ops/config');
    let config = getCareerOpsConfig(userId || 'default');

    if (!config) {
      return NextResponse.json(
        { error: 'No career config found. Please set up your profile first.' },
        { status: 400 }
      );
    }

    const { evaluateJob } = await import('@/lib/career-ops/evaluate');
    const result = await evaluateJob(jobUrl || '', jobDescription, config);

    return NextResponse.json(result);
  } catch (error) {
    console.error('Evaluate API error:', error);
    return NextResponse.json(
      { error: 'Failed to evaluate job', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}