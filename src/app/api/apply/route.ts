import { NextResponse } from "next/server";
import { getSupabase } from '@/lib/db/supabase';
import { getAuthUser } from '@/lib/auth/auth';
import { evaluateJob } from "@/lib/career-ops/evaluate";
import { getCareerOpsConfig } from "@/lib/career-ops/config";
import { tailorResume } from "@/lib/ai/tailor-resume";
import { generatePersonalizedCover } from "@/lib/ai/generate-cover";
import { analyzeSkillGap, generateWeeklyPlan } from "@/lib/career-ops/learning-plan";
import { requireConsent } from "@/lib/dpdp/consent-check";

export async function POST(request: Request) {
  try {
    const user = await getAuthUser(request);
    if (!user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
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
    const evaluation = config ? await evaluateJob(jobUrl || '', jobDescription, config) : null;

    const { data: profileData } = await supabase
      .from('user_profiles')
      .select('name, email, phone, preferences, resume_url')
      .eq('user_id', user.id)
      .single();

    if (!profileData) {
      return NextResponse.json(
        { success: false, error: 'User profile not found' },
        { status: 404 }
      );
    }

    const gaps = jobDescription
      ? analyzeSkillGap(
          jobDescription.split('\n').filter((l: string) => l.toLowerCase().includes('require') || l.toLowerCase().includes('must')),
          [],
          { experienceLevel: profileData.preferences?.experience_level }
        )
      : [];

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
      gapAnalysis: gaps.length > 0 ? {
        gaps,
        weeklyPlan: generateWeeklyPlan(gaps),
        totalGaps: gaps.length,
      } : null,
    };

    if (confirmGenerate) {
      const documents: any = {};

      if (profileData.resume_url) {
        try {
          const resumeResponse = await fetch(profileData.resume_url);
          const resumeContent = await resumeResponse.text();
          const tailoredResult = await tailorResume(resumeContent, jobDescription, undefined, user.id);
          if (tailoredResult.success && tailoredResult.tailoredContent) {
            documents.resume = tailoredResult.tailoredContent;
          }
        } catch (err) {
          console.error('[Apply] Resume tailoring error:', err);
        }
      }

      try {
        const coverResult = await generatePersonalizedCover(
          { name: profileData.name || 'Candidate', email: profileData.email, phone: profileData.phone },
          { title: jobTitle, company: jobCompany, description: jobDescription },
          profileData.preferences?.resume_summary || '',
          { tone: 'professional', length: 'medium' },
          user.id
        );
        if (coverResult.success && coverResult.content) {
          documents.coverLetter = coverResult.content;
        }
      } catch (err) {
        console.error('[Apply] Cover letter error:', err);
      }

      result.documents = documents;

      const now = new Date().toISOString();
      const { data: existingApp } = await supabase
        .from('applications')
        .select('id')
        .eq('user_id', user.id)
        .eq('job_title', jobTitle)
        .eq('company_name', jobCompany)
        .maybeSingle();

      if (existingApp) {
        await supabase
          .from('applications')
          .update({
            status: 'APPLIED',
            match_score: evaluation?.matchScore || null,
            updated_at: now,
          })
          .eq('id', existingApp.id);
      } else {
        const { data: newApp } = await supabase
          .from('applications')
          .insert({
            user_id: user.id,
            company_name: jobCompany,
            job_title: jobTitle,
            job_url: jobUrl || '',
            status: 'APPLIED',
            match_score: evaluation?.matchScore || null,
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

      result.applicationCreated = true;
    }

    return NextResponse.json(result);
  } catch (error: any) {
    console.error('[Apply] Error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to process application' },
      { status: 500 }
    );
  }
}
