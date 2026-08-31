import { runAI } from './orchestrator';

interface KeywordExtractionResult {
  success: boolean;
  keywords?: string[];
  error?: string;
}

interface ResumeTailoringResult {
  success: boolean;
  tailoredContent?: string;
  matchedKeywords?: string[];
  error?: string;
  tokens?: number;
}

const KEYWORD_EXTRACTION_PROMPT = `You are an expert HR recruiter. Extract the most important keywords and skills from this job description.

Return a JSON array of the top 10-15 keywords/skills found in the job description. Focus on:
- Technical skills and tools
- Soft skills
- Industry-specific terms
- Required certifications
- Action verbs

Job Description:
{jobDescription}

Return ONLY a JSON array of strings, no other text. Example: ["JavaScript", "React", "Communication", "Problem Solving"]`;

const RESUME_TAILORING_PROMPT = `You are a professional resume writer. Tailor the candidate's resume to match the job description.

CANDIDATE'S CURRENT RESUME:
{resumeContent}

JOB DESCRIPTION:
{jobDescription}

KEYWORDS TO INCORPORATE:
{keywords}

INSTRUCTIONS:
1. Highlight experience and skills that match the job requirements
2. Incorporate the keywords naturally into the resume
3. Quantify achievements where possible
4. Remove or de-emphasize irrelevant experience
5. Adjust summary/objective to align with the role
6. Use action verbs and industry-standard terminology
7. Keep the resume format clean and professional
8. Return the complete tailored resume in markdown format

IMPORTANT: Return ONLY the tailored resume content, no explanations or commentary.`;

export async function extractKeywordsFromJobDescription(
  jobDescription: string,
  userId?: string
): Promise<KeywordExtractionResult> {
  try {
    const prompt = KEYWORD_EXTRACTION_PROMPT.replace(
      '{jobDescription}',
      jobDescription
    );

    const response = await runAI({
      task: 'tailor_resume',
      prompt,
      systemPrompt: 'You are a JSON-only output assistant. Return ONLY a JSON array of strings.',
      temperature: 0.3,
      maxTokens: 512,
    }, userId);

    if (!response.success || !response.content) {
      return {
        success: false,
        error: response.error || 'Failed to extract keywords',
      };
    }

    try {
      const keywords = JSON.parse(response.content);
      if (!Array.isArray(keywords)) {
        throw new Error('Response is not an array');
      }
      return {
        success: true,
        keywords: keywords.filter((k: any) => typeof k === 'string'),
      };
    } catch (parseError) {
      console.error('[TailorResume] Keyword parse error:', parseError);
      const match = response.content.match(/\[[\s\S]*?\]/);
      if (match) {
        const keywords = JSON.parse(match[0]);
        return { success: true, keywords };
      }
      return {
        success: false,
        error: 'Failed to parse keywords from response',
      };
    }
  } catch (error: any) {
    return {
      success: false,
      error: error.message || 'Unknown error',
    };
  }
}

export async function tailorResume(
  resumeContent: string,
  jobDescription: string,
  keywords?: string[],
  userId?: string
): Promise<ResumeTailoringResult> {
  try {
    let extractedKeywords = keywords;

    if (!extractedKeywords) {
      const keywordResult = await extractKeywordsFromJobDescription(jobDescription, userId);
      if (!keywordResult.success || !keywordResult.keywords) {
        return {
          success: false,
          error: keywordResult.error || 'Failed to extract keywords',
        };
      }
      extractedKeywords = keywordResult.keywords;
    }

    const prompt = RESUME_TAILORING_PROMPT
      .replace('{resumeContent}', resumeContent)
      .replace('{jobDescription}', jobDescription)
      .replace('{keywords}', extractedKeywords.join(', '));

    const response = await runAI({
      task: 'tailor_resume',
      prompt,
      systemPrompt: 'You are a professional resume writer. Return only the tailored resume content in markdown format.',
      temperature: 0.7,
      maxTokens: 4096,
    }, userId);

    if (!response.success || !response.content) {
      return {
        success: false,
        error: response.error || 'Failed to tailor resume',
        matchedKeywords: extractedKeywords,
      };
    }

    return {
      success: true,
      tailoredContent: response.content,
      matchedKeywords: extractedKeywords,
      tokens: response.usage?.totalTokens,
    };
  } catch (error: any) {
    return {
      success: false,
      error: error.message || 'Unknown error',
    };
  }
}
