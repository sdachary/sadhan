import { NextRequest, NextResponse } from 'next/server';
import { requireConsent } from '@/lib/dpdp/consent-check';
export const runtime = "edge";


export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { jobUrl, jobDescription, userId } = body;

    if (userId) {
      const consent = await requireConsent(userId, 'ai_processing');
      if (!consent.ok) {
        return NextResponse.json({
          success: false, error: 'AI processing consent required',
          missing: consent.missing,
        }, { status: 403 });
      }
    }

    if (!jobDescription) {
      return NextResponse.json(
        { error: 'jobDescription is required' },
        { status: 400 }
      );
    }

    const { getCareerOpsConfig } = await import('@/lib/career-ops/config');
    const config = getCareerOpsConfig(userId || 'default');

    if (!config) {
      return NextResponse.json(
        { error: 'No career config found. Please set up your profile first.' },
        { status: 400 }
      );
    }

    // Try AI evaluation first, fall back to keyword
    const { evaluateJobAI } = await import('@/lib/career-ops/evaluate-ai');
    const companyName = body.companyName || '';
    const jobTitle = body.jobTitle || '';

    if (jobUrl && companyName && jobTitle && userId) {
      const aiResult = await evaluateJobAI(jobUrl, jobDescription, companyName, jobTitle, config);
      return NextResponse.json({ ...aiResult, ai: true });
    }

    const { evaluateJob } = await import('@/lib/career-ops/evaluate');
    const result = await evaluateJob(jobUrl || '', jobDescription, config);

    return NextResponse.json({ ...result, ai: false });
  } catch (error) {
    console.error('Evaluate API error:', error);
    return NextResponse.json(
      { error: 'Failed to evaluate job', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}