export interface GitHubRepo {
  name: string;
  description: string;
  url: string;
  stars: number;
  forks: number;
  language: string;
  topics: string[];
  updatedAt: string;
}

export interface GitHubProfile {
  username: string;
  name: string;
  bio: string;
  avatarUrl: string;
  location: string;
  company: string;
  blog: string;
  repos: GitHubRepo[];
  languages: { name: string; percentage: number }[];
  topLanguages: string[];
  totalStars: number;
  totalForks: number;
  totalContributions: number;
  contributionStreak: number;
}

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

export interface GapAnalysis {
  skill: string;
  importance: 'critical' | 'important' | 'nice-to-have';
  currentLevel: 'none' | 'basic' | 'intermediate';
  resources: LearningResource[];
  estimatedTime: string;
  realistic: boolean;
}

export interface LearningPlan {
  gaps: GapAnalysis[];
  weeklyPlan: WeeklyPlan[];
  totalDuration: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  prerequisites: string[];
}
