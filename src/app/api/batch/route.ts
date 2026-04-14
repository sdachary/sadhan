import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'edge';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { jobs, userId } = body;

    if (!jobs || !Array.isArray(jobs) || jobs.length === 0) {
      return NextResponse.json(
        { error: 'jobs array is required' },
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
    
    const results = [];
    const errors: string[] = [];

    for (const job of jobs) {
      try {
        const evaluation = await evaluateJob(job.url || '', job.description || '', config);
        results.push({
          job,
          evaluation,
        });
      } catch (err) {
        errors.push(`Failed to evaluate job ${job.url}: ${err instanceof Error ? err.message : 'Unknown error'}`);
      }
    }

    return NextResponse.json({
      results,
      errors,
      summary: {
        total: jobs.length,
        evaluated: results.length,
        failed: errors.length,
      },
    });
  } catch (error) {
    console.error('Batch API error:', error);
    return NextResponse.json(
      { error: 'Failed to process batch', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}