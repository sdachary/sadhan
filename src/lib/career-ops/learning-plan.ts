import type { Gap } from './types';

export interface LearningResource {
  title: string;
  url: string;
  platform: 'coursera' | 'udemy' | 'youtube' | 'docs' | 'book' | 'article' | 'course' | 'tutorial' | 'practice';
  duration: string;
  relevance: number;
}

export interface WeeklyPlan {
  week: number;
  focus: string;
  resources: LearningResource[];
  milestone: string;
}

export interface LearningPlan {
  gaps: GapAnalysis[];
  weeklyPlan: WeeklyPlan[];
  totalDuration: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  prerequisites: string[];
}

export interface GapAnalysis {
  skill: string;
  importance: 'critical' | 'important' | 'nice-to-have';
  currentLevel: 'none' | 'basic' | 'intermediate';
  resources: LearningResource[];
  estimatedTime: string;
  realistic: boolean;
}

const RESOURCE_LIBRARY: Record<string, LearningResource[]> = {
  python: [
    { title: 'Python Official Docs', url: 'https://docs.python.org/3/', platform: 'docs', duration: '2 weeks', relevance: 10 },
    { title: 'Python for Everybody (Coursera)', url: 'https://www.coursera.org/specializations/python', platform: 'coursera', duration: '8 weeks', relevance: 9 },
    { title: 'Automate the Boring Stuff', url: 'https://automatetheboringstuff.com/', platform: 'book', duration: '4 weeks', relevance: 8 },
  ],
  javascript: [
    { title: 'MDN JavaScript Guide', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide', platform: 'docs', duration: '2 weeks', relevance: 10 },
    { title: 'JavaScript: The Good Parts', url: 'https://www.oreilly.com/library/view/javascript-the-good/9780596517748/', platform: 'book', duration: '3 weeks', relevance: 8 },
    { title: 'freeCodeCamp JavaScript', url: 'https://www.freecodecamp.org/learn/javascript-algorithms-and-data-structures/', platform: 'course', duration: '6 weeks', relevance: 9 },
  ],
  typescript: [
    { title: 'TypeScript Handbook', url: 'https://www.typescriptlang.org/docs/', platform: 'docs', duration: '1 week', relevance: 10 },
    { title: 'TypeScript Deep Dive', url: 'https://basarat.gitbook.io/typescript/', platform: 'book', duration: '2 weeks', relevance: 9 },
  ],
  react: [
    { title: 'React Docs (Beta)', url: 'https://react.dev/', platform: 'docs', duration: '2 weeks', relevance: 10 },
    { title: 'Epic React (Kent C. Dodds)', url: 'https://epicreact.dev/', platform: 'course', duration: '6 weeks', relevance: 9 },
    { title: 'React Tutorial (Scrimba)', url: 'https://scrimba.com/learn/learnreact', platform: 'tutorial', duration: '3 weeks', relevance: 8 },
  ],
  'next.js': [
    { title: 'Next.js Docs', url: 'https://nextjs.org/docs', platform: 'docs', duration: '1 week', relevance: 10 },
    { title: 'Next.js Learn', url: 'https://nextjs.org/learn', platform: 'course', duration: '2 weeks', relevance: 9 },
  ],
  docker: [
    { title: 'Docker Get Started', url: 'https://docs.docker.com/get-started/', platform: 'docs', duration: '1 week', relevance: 10 },
    { title: 'Docker Mastery (Udemy)', url: 'https://www.udemy.com/course/docker-mastery/', platform: 'udemy', duration: '3 weeks', relevance: 9 },
  ],
  kubernetes: [
    { title: 'Kubernetes Basics', url: 'https://kubernetes.io/docs/tutorials/', platform: 'docs', duration: '2 weeks', relevance: 10 },
    { title: 'CKAD Certification (Udemy)', url: 'https://www.udemy.com/course/certified-kubernetes-application-developer/', platform: 'udemy', duration: '4 weeks', relevance: 8 },
  ],
  aws: [
    { title: 'AWS Free Tier Docs', url: 'https://aws.amazon.com/free/', platform: 'docs', duration: '2 weeks', relevance: 9 },
    { title: 'AWS Certified Solutions Architect (Coursera)', url: 'https://www.coursera.org/learn/aws-certified-architect-associate', platform: 'coursera', duration: '6 weeks', relevance: 8 },
  ],
  sql: [
    { title: 'SQL Tutorial (W3Schools)', url: 'https://www.w3schools.com/sql/', platform: 'tutorial', duration: '1 week', relevance: 10 },
    { title: 'SQL for Data Analysis (Coursera)', url: 'https://www.coursera.org/learn/sql-for-data-analysis', platform: 'coursera', duration: '4 weeks', relevance: 9 },
  ],
  git: [
    { title: 'Git Pro Book', url: 'https://git-scm.com/book/en/v2', platform: 'book', duration: '1 week', relevance: 10 },
    { title: 'Learn Git Branching', url: 'https://learngitbranching.js.org/', platform: 'tutorial', duration: '2 days', relevance: 9 },
  ],
  'machine learning': [
    { title: 'Andrew Ng ML Course (Coursera)', url: 'https://www.coursera.org/learn/machine-learning', platform: 'coursera', duration: '8 weeks', relevance: 10 },
    { title: 'Fast.ai Practical DL', url: 'https://course.fast.ai/', platform: 'course', duration: '7 weeks', relevance: 9 },
  ],
  'deep learning': [
    { title: 'Deep Learning Specialization (Coursera)', url: 'https://www.coursera.org/specializations/deep-learning', platform: 'coursera', duration: '12 weeks', relevance: 10 },
    { title: 'd2l.ai', url: 'https://d2l.ai/', platform: 'book', duration: '8 weeks', relevance: 9 },
  ],
  'data structures': [
    { title: 'Algorithms (Princeton/Coursera)', url: 'https://www.coursera.org/learn/algorithms-part1', platform: 'coursera', duration: '6 weeks', relevance: 10 },
    { title: 'LeetCode Patterns', url: 'https://leetcode.com/explore/', platform: 'practice', duration: '4 weeks', relevance: 9 },
  ],
  'system design': [
    { title: 'System Design Primer', url: 'https://github.com/donnemartin/system-design-primer', platform: 'book', duration: '4 weeks', relevance: 10 },
    { title: 'Designing Data-Intensive Applications', url: 'https://dataintensive.net/', platform: 'book', duration: '6 weeks', relevance: 9 },
  ],
  testing: [
    { title: 'Testing JavaScript (Kent C. Dodds)', url: 'https://testingjavascript.com/', platform: 'course', duration: '3 weeks', relevance: 9 },
    { title: 'jest docs', url: 'https://jestjs.io/docs/getting-started', platform: 'docs', duration: '1 week', relevance: 10 },
  ],
  graphql: [
    { title: 'GraphQL Docs', url: 'https://graphql.org/learn/', platform: 'docs', duration: '1 week', relevance: 10 },
    { title: 'How to GraphQL', url: 'https://www.howtographql.com/', platform: 'tutorial', duration: '2 weeks', relevance: 9 },
  ],
  'ci/cd': [
    { title: 'GitHub Actions Docs', url: 'https://docs.github.com/en/actions', platform: 'docs', duration: '1 week', relevance: 10 },
    { title: 'CI/CD Pipeline (Coursera)', url: 'https://www.coursera.org/learn/ci-cd-pipeline', platform: 'coursera', duration: '3 weeks', relevance: 8 },
  ],
};

function findResources(skill: string): LearningResource[] {
  const normalized = skill.toLowerCase().trim();

  for (const [key, resources] of Object.entries(RESOURCE_LIBRARY)) {
    if (normalized.includes(key) || key.includes(normalized)) {
      return resources;
    }
  }

  const query = encodeURIComponent(`${skill} tutorial`);
  return [
    { title: `${skill} — Google Search`, url: `https://www.google.com/search?q=${query}`, platform: 'article', duration: 'Varies', relevance: 5 },
    { title: `${skill} on YouTube`, url: `https://www.youtube.com/results?search_query=${query}`, platform: 'youtube', duration: 'Varies', relevance: 5 },
    { title: `${skill} — Coursera`, url: `https://www.coursera.org/search?query=${query}`, platform: 'coursera', duration: 'Varies', relevance: 5 },
  ];
}

function estimateTime(skill: string, currentLevel: string): string {
  if (currentLevel === 'none') return '4-6 weeks';
  if (currentLevel === 'basic') return '2-3 weeks';
  return '1-2 weeks';
}

function assessImportance(skill: string, requirements: string[]): 'critical' | 'important' | 'nice-to-have' {
  const criticalKeywords = ['required', 'must have', 'essential', 'mandatory', 'expert'];
  const importantKeywords = ['preferred', 'strong', 'experience with', 'knowledge of'];

  for (const req of requirements) {
    const lower = req.toLowerCase();
    if (lower.includes(skill.toLowerCase())) {
      for (const ck of criticalKeywords) {
        if (lower.includes(ck)) return 'critical';
      }
      for (const ik of importantKeywords) {
        if (lower.includes(ik)) return 'important';
      }
    }
  }
  return 'nice-to-have';
}

export function analyzeSkillGap(
  gapRequirements: string[],
  missingSkills: string[],
  config?: { experienceLevel?: string; preferredRoles?: string[] }
): GapAnalysis[] {
  const allSkills = missingSkills.length > 0 ? missingSkills : gapRequirements;
  const unique = [...new Set(allSkills)];
  const requirements = gapRequirements;

  return unique.slice(0, 10).map(skill => {
    const resources = findResources(skill);
    const currentLevel: 'none' | 'basic' | 'intermediate' = 'none';
    const estimatedTime = estimateTime(skill, currentLevel);
    const importance = assessImportance(skill, requirements);

    return {
      skill,
      importance,
      currentLevel,
      resources: resources.slice(0, 3),
      estimatedTime,
      realistic: importance !== 'critical' || resources.length > 1,
    };
  });
}

export function generateWeeklyPlan(gaps: GapAnalysis[]): WeeklyPlan[] {
  const sorted = [...gaps].sort((a, b) => {
    const order = { critical: 0, important: 1, 'nice-to-have': 2 };
    return order[a.importance] - order[b.importance];
  });

  const plan: WeeklyPlan[] = [];
  let week = 1;

  for (const gap of sorted) {
    if (week > 12) break;

    plan.push({
      week,
      focus: gap.skill,
      resources: gap.resources,
      milestone: gap.currentLevel === 'none'
        ? `Understand fundamentals of ${gap.skill}`
        : `Build a small project using ${gap.skill}`,
    });
    week++;
  }

  return plan;
}

export function createLearningPlan(
  gapRequirements: string[],
  missingSkills: string[],
  options?: { experienceLevel?: string; preferredRoles?: string[] }
): LearningPlan {
  const gaps = analyzeSkillGap(gapRequirements, missingSkills, options);
  const weeklyPlan = generateWeeklyPlan(gaps);

  const totalWeeks = weeklyPlan.length;
  const totalDuration = totalWeeks <= 4 ? '1 month' : totalWeeks <= 8 ? '2 months' : '3 months';

  const criticalCount = gaps.filter(g => g.importance === 'critical').length;
  const difficulty = criticalCount > 3 ? 'advanced' : criticalCount > 1 ? 'intermediate' : 'beginner';

  const prerequisites = gaps
    .filter(g => g.importance === 'critical' && g.currentLevel === 'none')
    .slice(0, 3)
    .map(g => `Basic understanding of ${g.skill}`);

  return {
    gaps,
    weeklyPlan,
    totalDuration,
    difficulty,
    prerequisites,
  };
}
