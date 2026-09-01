import { NextResponse } from "next/server";
import { getSupabase } from '@/lib/db/supabase';
import { requireConsent } from "@/lib/dpdp/consent-check";
import { tailorResume } from "@/lib/ai/tailor-resume";
import { generatePersonalizedCover } from "@/lib/ai/generate-cover";
import { requireAuth, AuthError } from '@/lib/auth/auth';


interface GenerateDocumentsRequest {
  jobId?: string;
  jobDetails?: {
    title: string;
    company: string;
    description: string;
  };
  options?: {
    tailorResume?: boolean;
    generateCoverLetter?: boolean;
    coverLetterTone?: 'professional' | 'casual' | 'enthusiastic';
    coverLetterLength?: 'short' | 'medium' | 'long';
  };
}

export async function POST(request: Request) {
  try {
    const user = await requireAuth(request);
    const body: GenerateDocumentsRequest = await request.json();
    const { jobId, jobDetails, options = {} } = body;

    const consent = await requireConsent(user.id, 'ai_processing');
    if (!consent.ok) {
      return NextResponse.json({
        success: false, error: 'AI processing consent required',
        missing: consent.missing,
        provider: 'OpenRouter',
      }, { status: 403 });
    }

    if (!jobId && !jobDetails) {
      return NextResponse.json(
        { success: false, error: 'Either jobId or jobDetails is required' },
        { status: 400 }
      );
    }

    const supabase = getSupabase();
    if (!supabase) {
      return NextResponse.json(
        { success: false, error: 'Supabase not initialized' },
        { status: 500 }
      );
    }

    let resolvedJobDetails = jobDetails;

    if (jobId && !jobDetails) {
      const { data: jobData, error: jobError } = await supabase
        .from('job_listings')
        .select('title, company, description')
        .eq('id', jobId)
        .single();

      if (jobError) {
        return NextResponse.json(
          { success: false, error: 'Failed to fetch job details' },
          { status: 404 }
        );
      }

      resolvedJobDetails = {
        title: jobData.title,
        company: jobData.company,
        description: jobData.description || '',
      };
    }

    const { data: profileData, error: profileError } = await supabase
      .from('user_profiles')
      .select('name, email, phone, preferences')
      .eq('id', user.id)
      .single();

    if (profileError) {
      return NextResponse.json(
        { success: false, error: 'Failed to fetch user profile' },
        { status: 404 }
      );
    }

    const { data: applicationData } = await supabase
      .from('applications')
      .select('id, resume_url, documents')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(1)
      .single();

    const documents: {
      resume?: { tailored: string };
      coverLetter?: string;
    } = {};

    if (options.tailorResume !== false) {
      const resumeUrl = applicationData?.resume_url;
      if (resumeUrl) {
        try {
          const resumeResponse = await fetch(resumeUrl);
          const resumeContent = await resumeResponse.text();

          const tailoredResult = await tailorResume(
            resumeContent,
            resolvedJobDetails?.description ?? '',
            undefined,
            user.id
          );

          if (tailoredResult.success && tailoredResult.tailoredContent) {
            documents.resume = {
              tailored: tailoredResult.tailoredContent,
            };
          }
        } catch (err) {
          console.error('[GenerateDocuments] Resume tailoring error:', err);
        }
      }
    }

    if (options.generateCoverLetter !== false) {
      const userProfile = {
        name: profileData.name || 'Candidate',
        email: profileData.email,
        phone: profileData.phone,
      };

      const resumeSummary = profileData.preferences?.resume_summary || '';
      const existingResume = documents.resume?.tailored || '';

      const coverResult = await generatePersonalizedCover(
        userProfile,
        resolvedJobDetails as { title: string; company: string; description?: string },
        existingResume || resumeSummary,
        {
          tone: options.coverLetterTone || 'professional',
          length: options.coverLetterLength || 'medium',
        },
        user.id
      );

      if (coverResult.success && coverResult.content) {
        documents.coverLetter = coverResult.content;
      }
    }

    let applicationDocId: string | null = null;
    if (applicationData?.id) {
      const { data: docData, error: docError } = await supabase
        .from('application_documents')
        .upsert({
          application_id: applicationData.id,
          resume_url: documents.resume?.tailored,
          cover_letter: documents.coverLetter,
        }, { onConflict: 'application_id' })
        .select()
        .single();

      if (!docError && docData) {
        applicationDocId = docData.id;
      }
    }

    return NextResponse.json({
      success: true,
      documents,
      applicationDocId,
      meta: {
        job: resolvedJobDetails,
        user: {
          name: profileData.name,
          email: profileData.email,
        },
        generatedAt: new Date().toISOString(),
      },
    });

  } catch (error: any) {
    if (error instanceof AuthError) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }
    console.error('[GenerateDocuments] Error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to generate documents' },
      { status: 500 }
    );
  }
}
