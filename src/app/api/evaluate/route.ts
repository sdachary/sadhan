import { NextRequest, NextResponse } from 'next/server';
import { requireConsent } from '@/lib/dpdp/consent-check';
import { requireAuth, AuthError } from '@/lib/auth/auth';
import { checkRedisRateLimit } from '@/lib/rates/redis-rate-limit';


export async function POST(request: NextRequest) {
  try {
    const user = await requireAuth(request);
    const rl = await checkRedisRateLimit(`evaluate:user:${user.id}`, 20, 60_000);
    if (!rl.allowed) {
      return NextResponse.json(
        { success: false, error: 'Too many evaluation requests. Try again shortly.' },
        { status: 429, headers: { 'Retry-After': String(rl.retryAfter ?? 60) } }
      );
    }
    const body = await request.json();
    const { jobUrl, jobDescription } = body;

    const consent = await requireConsent(user.id, 'ai_processing');
    if (!consent.ok) {
      return NextResponse.json({
        success: false, error: 'AI processing consent required',
        missing: consent.missing,
      }, { status: 403 });
    }

    if (!jobDescription) {
      return NextResponse.json(
        { error: 'jobDescription is required' },
        { status: 400 }
      );
    }

    const { getCareerOpsConfig } = await import('@/lib/career-ops/config');
    const config = getCareerOpsConfig(user.id);

    if (!config) {
      return NextResponse.json(
        { error: 'No career config found. Please set up your profile first.' },
        { status: 400 }
      );
    }

    const { evaluateJobAI } = await import('@/lib/career-ops/evaluate-ai');
    const companyName = body.companyName || '';
    const jobTitle = body.jobTitle || '';

    if (jobUrl && companyName && jobTitle) {
      const aiResult = await evaluateJobAI(jobUrl, jobDescription, companyName, jobTitle, config, user.id);
      return NextResponse.json({ ...aiResult, ai: true });
    }

    const { evaluateJob } = await import('@/lib/career-ops/evaluate');
    const result = await evaluateJob(jobUrl || '', jobDescription, config);

    return NextResponse.json({ ...result, ai: false });
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    console.error('Evaluate API error:', error);
    return NextResponse.json(
      { error: 'Failed to evaluate job' },
      { status: 500 }
    );
  }
}