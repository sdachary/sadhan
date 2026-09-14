import type { CareerOpsConfig, EvaluationResult, Gap, Story, TargetRole } from './types';

export async function evaluateJob(
  jobUrl: string,
  jobDescription: string,
  config: CareerOpsConfig
): Promise<EvaluationResult> {
  const archetype = detectArchetype(jobDescription, config.targetRoles.archetypes);
  const matchScore = calculateMatchScore(jobDescription, config);
  const gaps = identifyGaps(jobDescription, config);
  const stories = generateStories(archetype, jobDescription);
  
  return {
    archetype: archetype.name,
    domain: detectDomain(jobDescription),
    function: detectFunction(jobDescription),
    seniority: detectSeniority(jobDescription),
    remote: detectRemote(jobDescription),
    teamSize: undefined,
    tldr: generateTLDR(archetype, matchScore),
    matchScore,
    cvMatch: {
      matched: findMatchedRequirements(jobDescription, config),
      gaps,
    },
    levelStrategy: {
      detected: detectSeniority(jobDescription),
      plan: generateLevelStrategy(archetype, config),
    },
    compensation: {
      marketRange: '',
      sources: [],
    },
    personalization: {
      cv: generateCVChanges(gaps),
      linkedin: generateLinkedInChanges(archetype),
    },
    stories,
  };
}

function detectArchetype(jobDescription: string, archetypes: TargetRole[]): TargetRole {
  const lower = jobDescription.toLowerCase();

  const scores = archetypes.map(archetype => {
    let score = 0;
    const keywords = archetype.keywords || [];
    for (const kw of keywords) {
      if (lower.includes(kw.toLowerCase())) score++;
    }
    return { archetype, score };
  });

  scores.sort((a, b) => b.score - a.score);
  return scores[0]?.archetype || archetypes[0];
}

function calculateMatchScore(jobDescription: string, config: CareerOpsConfig): number {
  const lower = jobDescription.toLowerCase();
  const skills = config.narrative?.superpowers || [];

  if (skills.length === 0) return 50;

  let matches = 0;
  for (const skill of skills) {
    if (lower.includes(skill.toLowerCase())) matches++;
  }

  const baseScore = (matches / skills.length) * 100;
  return Math.min(Math.round(baseScore + 20), 100);
}

function identifyGaps(jobDescription: string, config: CareerOpsConfig): Gap[] {
  const gaps: Gap[] = [];
  const required = extractRequirements(jobDescription);

  for (const req of required) {
    const hasMatch = config.narrative.superpowers.some(s => 
      req.toLowerCase().includes(s.toLowerCase())
    );

    if (!hasMatch) {
      gaps.push({
        requirement: req,
        isBlocker: req.includes('required') || req.includes('must have'),
        mitigation: generateMitigation(req),
      });
    }
  }

  return gaps.slice(0, 5);
}

function extractRequirements(text: string): string[] {
  const requirements: string[] = [];
  const lines = text.split('\n');

  for (const line of lines) {
    if (line.toLowerCase().includes('require') || line.toLowerCase().includes('must have')) {
      requirements.push(line.trim());
    }
  }

  return requirements.slice(0, 10);
}

function generateMitigation(_requirement: string): string {
  return `Highlight adjacent experience and demonstrate quick learning capability`;
}

function findMatchedRequirements(jobDescription: string, config: CareerOpsConfig): string[] {
  const lower = jobDescription.toLowerCase();
  const matched: string[] = [];

  for (const superpower of config.narrative?.superpowers || []) {
    if (lower.includes(superpower.toLowerCase())) {
      matched.push(superpower);
    }
  }

  return matched;
}

function generateStories(_archetype: TargetRole, _jobDescription: string): Story[] {
  return [
    {
      id: '1',
      requirement: 'Key requirement from JD',
      situation: 'Describe the context',
      task: 'What you needed to do',
      action: 'How you did it',
      result: 'The outcome',
      reflection: 'What you learned',
    },
  ];
}

function detectDomain(text: string): string {
  const lower = text.toLowerCase();
  if (lower.includes('llm') || lower.includes('gpt') || lower.includes('ai model')) return 'LLMOps';
  if (lower.includes('agent') || lower.includes('autonomous')) return 'agentic';
  if (lower.includes('platform') || lower.includes('infrastructure')) return 'platform';
  return 'general';
}

function detectFunction(text: string): string {
  const lower = text.toLowerCase();
  if (lower.includes('build') || lower.includes('develop')) return 'build';
  if (lower.includes('consult') || lower.includes('advise')) return 'consult';
  if (lower.includes('manage') || lower.includes('lead')) return 'manage';
  return 'build';
}

function detectSeniority(text: string): string {
  const lower = text.toLowerCase();
  if (lower.includes('staff') || lower.includes('principal')) return 'Staff';
  if (lower.includes('senior') || lower.includes('sr.')) return 'Senior';
  if (lower.includes('junior') || lower.includes('jr.')) return 'Junior';
  return 'Mid';
}

function detectRemote(text: string): string {
  const lower = text.toLowerCase();
  if (lower.includes('remote') && !lower.includes('hybrid')) return 'full-remote';
  if (lower.includes('hybrid')) return 'hybrid';
  return 'onsite';
}

function generateTLDR(archetype: TargetRole, score: number): string {
  return `${archetype?.name || 'AI/ML Engineer'} role with ${score}% match - ${score >= 70 ? 'Strong fit' : score >= 50 ? 'Moderate fit' : 'Weak fit'}`;
}

function generateLevelStrategy(archetype: TargetRole, config: CareerOpsConfig): string {
  return `Position as ${archetype?.level || 'Senior'} based on experience. Highlight ${config.narrative?.superpowers?.[0] || 'technical skills'}.`;
}

function generateCVChanges(gaps: Gap[]): string[] {
  return gaps.slice(0, 5).map(gap => `Add "${gap.requirement}" to skills section`);
}

function generateLinkedInChanges(archetype: TargetRole): string[] {
  return [
    `Update headline to include "${archetype?.name || 'AI Engineer'}"`,
    'Add relevant keywords to About section',
  ];
}