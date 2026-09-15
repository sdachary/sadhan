import { NextResponse } from "next/server";
import { getSupabase } from '@/lib/db/supabase';
import { getAuthUser } from '@/lib/auth/auth';
import { evaluateJob } from "@/lib/career-ops/evaluate";
import { getCareerOpsConfig } from "@/lib/career-ops/config";
import { tailorResume } from "@/lib/ai/tailor-resume";
import { generatePersonalizedCover } from "@/lib/ai/generate-cover";
import { analyzeSkillGap, generateWeeklyPlan } from "@/lib/career-ops/learning-plan";
import { requireConsent } from "@/lib/dpdp/consent-check";
import { checkRedisRateLimit } from '@/lib/rates/redis-rate-limit';

async function analyzeApplication(
  supabase: any,
  config: any,
  userId: string,
  jobUrl: string,
  jobDescription: string
): Promise<{ evaluation: any; profile: any; gapAnalysis: any }> {
  const [evaluation, profileResult] = await Promise.all([
    config ? evaluateJob(jobUrl, jobDescription, config) : Promise.resolve(null),
    supabase
      .from('user_profiles')
      .select('name, email, phone, preferences, resume_url')
      .eq('user_id', userId)
      .single(),
  ]);
  const profile = profileResult.data;

  const gaps = jobDescription
    ? analyzeSkillGap(
        jobDescription.split('\n').filter((l: string) => l.toLowerCase().includes('require') || l.toLowerCase().includes('must')),
        [],
        { experienceLevel: profile?.preferences?.experience_level }
      )
    : [];

  const gapAnalysis = gaps.length > 0
    ? {
        gaps,
        weeklyPlan: generateWeeklyPlan(gaps),
        totalGaps: gaps.length,
      }
    : null;

  return { evaluation, profile, gapAnalysis };
}

async function generateApplicationDocuments(
  profileData: any,
  jobTitle: string,
  jobCompany: string,
  jobDescription: string,
  userId: string
): Promise<any> {
  const documents: any = {};

  const [tailoredResult, coverResult] = await Promise.all([
    (async () => {
      if (!profileData.resume_url) return null;
      try {
        const resumeResponse = await fetch(profileData.resume_url);
        const resumeContent = await resumeResponse.text();
        return await tailorResume(resumeContent, jobDescription, undefined, userId);
      } catch (err) {
        console.error('[Apply] Resume tailoring error:', err);
        return null;
      }
    })(),
    (async () => {
      try {
        return await generatePersonalizedCover(
          { name: profileData.name || 'Candidate', email: profileData.email, phone: profileData.phone },
          { title: jobTitle, company: jobCompany, description: jobDescription },
          profileData.preferences?.resume_summary || '',
          { tone: 'professional', length: 'medium' },
          userId
        );
      } catch (err) {
        console.error('[Apply] Cover letter error:', err);
        return null;
      }
    })(),
  ]);

  if (tailoredResult?.success && tailoredResult.tailoredContent) {
    documents.resume = tailoredResult.tailoredContent;
  }
  if (coverResult?.success && coverResult.content) {
    documents.coverLetter = coverResult.content;
  }

  return documents;
}

async function recordApplication(
  supabase: any,
  userId: string,
  jobTitle: string,
  jobCompany: string,
  jobUrl: string,
  matchScore: number | null,
  documents: any
): Promise<void> {
  const now = new Date().toISOString();
  const { data: existingApp } = await supabase
    .from('applications')
    .select('id')
    .eq('user_id', userId)
    .eq('job_title', jobTitle)
    .eq('company_name', jobCompany)
    .maybeSingle();

  if (existingApp) {
    await supabase
      .from('applications')
      .update({
        status: 'APPLIED',
        match_score: matchScore,
        updated_at: now,
      })
      .eq('id', existingApp.id);
  } else {
    const { data: newApp } = await supabase
      .from('applications')
      .insert({
        user_id: userId,
        company_name: jobCompany,
        job_title: jobTitle,
        job_url: jobUrl || '',
        status: 'APPLIED',
        match_score: matchScore,
        applied_at: now,
      })
      .select()
      .single();

    if (newApp && documents) {
      await supabase
        .from('application_documents')
        .insert({
          application_id: newApp.id,
          resume_url: documents.resume || null,
          cover_letter: documents.coverLetter || null,
        });
    }
  }
}

export async function POST(request: Request) {
  try {
    const user = await getAuthUser(request);
    if (!user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const rl = await checkRedisRateLimit(`apply:user:${user.id}`, 20, 60_000);
    if (!rl.allowed) {
      return NextResponse.json(
        { success: false, error: 'Too many apply requests. Try again shortly.' },
        { status: 429, headers: { 'Retry-After': String(rl.retryAfter ?? 60) } }
      );
    }

    const consent = await requireConsent(user.id, 'ai_processing', 'profile_enrichment');
    if (!consent.ok) {
      return NextResponse.json({
        success: false,
        error: 'This feature requires AI processing and profile enrichment consent. Go to Settings → Privacy & Consent.',
        missing: consent.missing,
      }, { status: 403 });
    }

    const body = await request.json();
    const {
      jobId,
      jobTitle,
      jobCompany,
      jobDescription,
      jobUrl,
      confirmGenerate,
    } = body;

    if (!jobId || !jobTitle || !jobCompany || !jobDescription) {
      return NextResponse.json(
        { success: false, error: 'jobId, jobTitle, jobCompany, and jobDescription are required' },
        { status: 400 }
      );
    }

    const supabase = getSupabase();
    if (!supabase) {
      return NextResponse.json({ error: 'Supabase not initialized' }, { status: 500 });
    }

    const config = getCareerOpsConfig(user.id);

    const { evaluation, profile, gapAnalysis } = await analyzeApplication(supabase, config, user.id, jobUrl || '', jobDescription);

    if (!profile) {
      return NextResponse.json(
        { success: false, error: 'User profile not found' },
        { status: 404 }
      );
    }

    const result: any = {
      success: true,
      evaluation: evaluation ? {
        matchScore: evaluation.matchScore,
        archetype: evaluation.archetype,
        domain: evaluation.domain,
        seniority: evaluation.seniority,
        tldr: evaluation.tldr,
        matched: evaluation.cvMatch.matched,
        gaps: evaluation.cvMatch.gaps,
      } : null,
      gapAnalysis,
    };

    if (confirmGenerate) {
      const documents = await generateApplicationDocuments(profile, jobTitle, jobCompany, jobDescription, user.id);
      result.documents = documents;
      await recordApplication(supabase, user.id, jobTitle, jobCompany, jobUrl, evaluation?.matchScore || null, documents);
      result.applicationCreated = true;
    }

    return NextResponse.json(result);
  } catch (error: any) {
    console.error('[Apply] Error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
