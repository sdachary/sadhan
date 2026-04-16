import { runOpenRouter } from './openrouter';

interface CoverLetterOptions {
  tone?: 'professional' | 'casual' | 'enthusiastic';
  length?: 'short' | 'medium' | 'long';
}

interface GenerateCoverResult {
  success: boolean;
  content?: string;
  error?: string;
  tokens?: number;
}

interface JobDetails {
  title: string;
  company: string;
  description?: string;
}

interface UserProfile {
  name: string;
  email: string;
  phone?: string;
  resumeSummary?: string;
}

const TONE_GUIDELINES = {
  professional: 'Use a formal, polished, and business-appropriate tone.',
  casual: 'Use a friendly, relaxed, and approachable tone.',
  enthusiastic: 'Use an energetic, excited, and positive tone that shows genuine passion.',
};

const LENGTH_GUIDELINES = {
  short: 'Keep the cover letter to 2-3 short paragraphs, approximately 200-250 words.',
  medium: 'Keep the cover letter to 3-4 paragraphs, approximately 300-400 words.',
  long: 'Use 4-5 paragraphs with detailed examples, approximately 450-550 words.',
};

function buildCoverLetterPrompt(
  userProfile: UserProfile,
  jobDetails: JobDetails,
  resumeSummary: string,
  options: CoverLetterOptions
): string {
  const toneGuideline = options.tone ? TONE_GUIDELINES[options.tone] : TONE_GUIDELINES.professional;
  const lengthGuideline = options.length ? LENGTH_GUIDELINES[options.length] : LENGTH_GUIDELINES.medium;

  return `You are a professional cover letter writer. Generate a compelling, personalized cover letter.

CANDIDATE INFORMATION:
Name: ${userProfile.name}
Email: ${userProfile.email}
${userProfile.phone ? `Phone: ${userProfile.phone}` : ''}

CANDIDATE PROFILE/SUMMARY:
${resumeSummary || 'Professional with relevant experience in the field.'}

JOB DETAILS:
Position: ${jobDetails.title}
Company: ${jobDetails.company}
${jobDetails.description ? `Job Description: ${jobDetails.description}` : ''}

GUIDELINES:
${toneGuideline}
${lengthGuideline}
- Highlight relevant experience and skills that match the job requirements
- Show enthusiasm for the ${jobDetails.company} and the ${jobDetails.title} role
- Use specific examples where possible
- No placeholders - write actual content based on the provided information
- Include the candidate's contact information naturally
- End with a professional closing

Generate the cover letter now:`;
}

export async function generateCoverLetter(
  userProfile: UserProfile,
  jobDetails: JobDetails,
  resumeSummary?: string,
  options: CoverLetterOptions = {}
): Promise<GenerateCoverResult> {
  const timeoutMs = 60000;

  try {
    const prompt = buildCoverLetterPrompt(userProfile, jobDetails, resumeSummary || '', options);
    
    const maxTokens = options.length === 'short' ? 1024 : options.length === 'long' ? 2048 : 1536;

    const response = await Promise.race([
      runOpenRouter(prompt, 'google/gemini-2.0-flash-001', {
        systemPrompt: 'You are a professional cover letter writer. Generate only the cover letter content without any preamble or explanation.',
        temperature: 0.8,
        maxTokens,
      }),
      new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error('Cover letter generation timed out')), timeoutMs)
      )
    ]);

    if (!response.success || !response.content) {
      return {
        success: false,
        error: response.error || 'Failed to generate cover letter',
      };
    }

    return {
      success: true,
      content: response.content,
      tokens: response.usage?.totalTokens,
    };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
    console.error('[GenerateCover] Error:', errorMessage);

    if (errorMessage.includes('timed out')) {
      return {
        success: false,
        error: 'Generation timed out after 60 seconds. Please try again.',
      };
    }

    return {
      success: false,
      error: errorMessage,
    };
  }
}

export async function generatePersonalizedCover(
  userProfile: UserProfile,
  jobDetails: JobDetails,
  resumeContent: string,
  options: CoverLetterOptions = {}
): Promise<GenerateCoverResult> {
  const maxLength = options.length === 'short' ? 500 : options.length === 'long' ? 2000 : 1000;

  const prompt = `Write a personalized cover letter for ${userProfile.name} applying to ${jobDetails.title} at ${jobDetails.company}.

CANDIDATE:
Name: ${userProfile.name}
Email: ${userProfile.email}
${userProfile.phone ? `Phone: ${userProfile.phone}` : ''}

RESUME:
${resumeContent}

${jobDetails.description ? `JOB DESCRIPTION:\n${jobDetails.description}` : ''}

Write a ${options.tone || 'professional'} cover letter (max ${maxLength} characters). Focus on matching their experience to the role.`;

  try {
    const response = await runOpenRouter(prompt, 'google/gemini-2.0-flash-001', {
      systemPrompt: 'You are a professional cover letter writer. Return only the cover letter content.',
      temperature: 0.8,
      maxTokens: Math.ceil(maxLength / 2),
    });

    if (!response.success || !response.content) {
      return {
        success: false,
        error: response.error || 'Failed to generate cover letter',
      };
    }

    return {
      success: true,
      content: response.content,
      tokens: response.usage?.totalTokens,
    };
  } catch (error: any) {
    return {
      success: false,
      error: error.message || 'Unknown error',
    };
  }
}
