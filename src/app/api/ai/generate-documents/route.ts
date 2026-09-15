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

async function fetchJobDetails(supabase: any, jobId: string): Promise<{ title: string; company: string; description: string } | null> {
  const { data: jobData, error: jobError } = await supabase
    .from('job_listings')
    .select('title, company, description')
    .eq('id', jobId)
    .single();

  if (jobError) return null;

  return {
    title: jobData.title,
    company: jobData.company,
    description: jobData.description || '',
  };
}

async function loadProfileData(supabase: any, userId: string): Promise<any | null> {
  const { data: profileData, error: profileError } = await supabase
    .from('user_profiles')
    .select('name, email, phone, preferences')
    .eq('id', userId)
    .single();

  if (profileError) return null;
  return profileData;
}

async function loadLatestApplication(supabase: any, userId: string): Promise<any> {
  const { data: applicationData } = await supabase
    .from('applications')
    .select('id, resume_url, documents')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(1)
    .single();

  return applicationData;
}

async function generateDocuments(
  profileData: any,
  applicationData: any,
  resolvedJobDetails: any,
  options: GenerateDocumentsRequest['options'],
  userId: string
): Promise<{ resume?: { tailored: string }; coverLetter?: string }> {
  const documents: any = {};

  if (options?.tailorResume !== false) {
    const resumeUrl = applicationData?.resume_url;
    if (resumeUrl) {
      try {
        const resumeResponse = await fetch(resumeUrl);
        const resumeContent = await resumeResponse.text();

        const tailoredResult = await tailorResume(
          resumeContent,
          resolvedJobDetails?.description ?? '',
          undefined,
          userId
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

  if (options?.generateCoverLetter !== false) {
    const existingResume = documents.resume?.tailored || '';
    const coverResult = await generatePersonalizedCover(
      {
        name: profileData.name || 'Candidate',
        email: profileData.email,
        phone: profileData.phone,
      },
      resolvedJobDetails as { title: string; company: string; description?: string },
      existingResume || profileData.preferences?.resume_summary || '',
      {
        tone: options?.coverLetterTone || 'professional',
        length: options?.coverLetterLength || 'medium',
      },
      userId
    );

    if (coverResult.success && coverResult.content) {
      documents.coverLetter = coverResult.content;
    }
  }

  return documents;
}

async function saveDocumentLink(supabase: any, applicationId: string, documents: any): Promise<string | null> {
  const { data: docData, error: docError } = await supabase
    .from('application_documents')
    .upsert({
      application_id: applicationId,
      resume_url: documents.resume?.tailored,
      cover_letter: documents.coverLetter,
    }, { onConflict: 'application_id' })
    .select()
    .single();

  if (docError || !docData) return null;
  return docData.id;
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

    let resolvedJobDetails: GenerateDocumentsRequest['jobDetails'] | null = jobDetails ?? null;

    if (jobId && !jobDetails) {
      resolvedJobDetails = await fetchJobDetails(supabase, jobId);
      if (!resolvedJobDetails) {
        return NextResponse.json(
          { success: false, error: 'Failed to fetch job details' },
          { status: 404 }
        );
      }
    }

    const profileData = await loadProfileData(supabase, user.id);
    if (!profileData) {
      return NextResponse.json(
        { success: false, error: 'Failed to fetch user profile' },
        { status: 404 }
      );
    }

    const applicationData = await loadLatestApplication(supabase, user.id);
    const documents = await generateDocuments(profileData, applicationData, resolvedJobDetails, options, user.id);

    let applicationDocId: string | null = null;
    if (applicationData?.id) {
      applicationDocId = await saveDocumentLink(supabase, applicationData.id, documents);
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
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
