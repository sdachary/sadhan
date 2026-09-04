import type { CareerOpsConfig } from './types';
import { runAI } from '@/lib/ai/orchestrator';

interface AIEvaluation {
  archetype: string;
  domain: string;
  function: string;
  seniority: string;
  remote: string;
  matchScore: number;
  tldr: string;
  blocks: {
    roleSummary: string;
    cvMatch: string;
    levelStrategy: string;
    compensation: string;
    customization: string;
    interviewPlan: string;
    legitimacy: string;
  };
  riskSummary: string;
  coverLetter: string;
}

export async function evaluateJobAI(
  jobUrl: string,
  jobDescription: string,
  companyName: string,
  jobTitle: string,
  config: CareerOpsConfig,
  userId?: string
): Promise<AIEvaluation> {
  const candidate = config.candidate;
  const narrative = config.narrative;
  const target = config.targetRoles;

  const prompt = `You are evaluating a job posting for a job seeker. Use the following profile to assess fit.

## Candidate Profile
Full Name: ${candidate.fullName}
Location: ${candidate.location}
Target Roles: ${target.primary?.join(', ')}
Headline: ${narrative.headline}
Exit Story: ${narrative.exitStory}
Superpowers: ${narrative.superpowers?.join(', ')}
Proof Points: ${narrative.proofPoints?.map(p => `- ${p.name}: ${p.heroMetric}`).join('\n')}
Compensation Target: ${config.compensation.targetRange} ${config.compensation.currency}
Location Flexibility: ${config.compensation.locationFlexibility}

## Job Posting
Company: ${companyName}
Title: ${jobTitle}
URL: ${jobUrl}
Description:
${jobDescription}

## Evaluation Instructions
Analyze the job posting against the candidate profile. Follow this A-G block structure:

**Block A — Role Summary**: Archetype (Data Analyst / Data Engineer / Analytics Engineer / BI Engineer / ML Engineer), domain, function, seniority, remote/hybrid/onsite, team size signals, 1-sentence TL;DR. Include a culture screen check against the candidate's preferences.

**Block B — Match with CV**: For each JD requirement, map to a CV line or mark as gap with mitigation. Score how many superpowers are relevant (0-100).

**Block C — Level & Strategy**: Detected level, strategy to position experience, downlevel risk.

**Block D — Comp & Demand**: Company type, compensation reliability, estimated range vs target.

**Block E — Customization Plan**: Top 5 CV changes + Top 3 LinkedIn changes tailored to this role.

**Block F — Interview Plan**: 4-8 STAR stories from the candidate's experience that address likely questions. Case study recommendation if relevant.

**Block G — Posting Legitimacy**: Is this real? Check: posting age signals, description specificity, company hiring signals, role-company fit, requirements realism.

**Risk Summary**: Aggregate table of key concerns.

**Cover Letter Draft**: 2-3 paragraph cover letter based on the candidate's proof points.

Return a JSON object exactly like this (no markdown, no code fences):
{
  "archetype": "...",
  "domain": "...",
  "function": "...",
  "seniority": "...",
  "remote": "...",
  "matchScore": <number 0-100>,
  "tldr": "...",
  "blocks": {
    "roleSummary": "...",
    "cvMatch": "...",
    "levelStrategy": "...",
    "compensation": "...",
    "customization": "...",
    "interviewPlan": "...",
    "legitimacy": "..."
  },
  "riskSummary": "...",
  "coverLetter": "..."
}`;

  try {
    const result = await runAI({
      task: 'job_match',
      prompt,
      systemPrompt: 'You are an expert career coach and job evaluator. Analyze jobs against candidate profiles honestly. Never fabricate experience.',
    }, userId);

    if (!result.success || !result.content) throw new Error(result.error || 'AI failed');
    const jsonMatch = result.content.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error('No JSON in AI response');
    return JSON.parse(jsonMatch[0]);
  } catch (err) {
    console.error('AI evaluation failed, falling back to keyword:', err);
    const { evaluateJob } = await import('./evaluate');
    const fallback = await evaluateJob(jobUrl, jobDescription, config);
    return {
      archetype: fallback.archetype,
      domain: fallback.domain,
      function: fallback.function,
      seniority: fallback.seniority,
      remote: fallback.remote,
      matchScore: fallback.matchScore,
      tldr: fallback.tldr,
      blocks: {
        roleSummary: `${fallback.archetype} role in ${fallback.domain}`,
        cvMatch: `Matched ${fallback.cvMatch.matched.length} requirements. ${fallback.cvMatch.gaps.length} gaps identified.`,
        levelStrategy: fallback.levelStrategy.plan,
        compensation: fallback.compensation.marketRange || 'No market data available',
        customization: `CV: ${fallback.personalization.cv.join(', ')}`,
        interviewPlan: 'Fallback evaluation — no AI-generated interview plan.',
        legitimacy: 'Not verified (fallback mode)',
      },
      riskSummary: 'Fallback evaluation — no AI risk assessment.',
      coverLetter: '',
    };
  }
}
