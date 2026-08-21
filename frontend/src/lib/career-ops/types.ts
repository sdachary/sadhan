export interface CandidateProfile {
  fullName: string;
  email: string;
  phone?: string;
  location: string;
  linkedin?: string;
  portfolioUrl?: string;
  github?: string;
}

export interface TargetRole {
  name: string;
  level: string;
  fit: 'primary' | 'secondary' | 'adjacent';
  keywords?: string[];
}

export interface Narrative {
  headline: string;
  exitStory: string;
  superpowers: string[];
  proofPoints: ProofPoint[];
}

export interface ProofPoint {
  name: string;
  url?: string;
  heroMetric: string;
}

export interface Compensation {
  targetRange: string;
  currency: string;
  minimum: string;
  locationFlexibility: string;
}

export interface CareerOpsConfig {
  candidate: CandidateProfile;
  targetRoles: {
    primary: string[];
    archetypes: TargetRole[];
  };
  narrative: Narrative;
  compensation: Compensation;
  location: {
    country: string;
    city: string;
    timezone: string;
    visaStatus: string;
  };
}

export interface EvaluationResult {
  archetype: string;
  domain: string;
  function: string;
  seniority: string;
  remote: string;
  teamSize?: number;
  tldr: string;
  matchScore: number;
  cvMatch: {
    matched: string[];
    gaps: Gap[];
  };
  levelStrategy: {
    detected: string;
    plan: string;
  };
  compensation: {
    marketRange: string;
    sources: string[];
  };
  personalization: {
    cv: string[];
    linkedin: string[];
  };
  stories: Story[];
}

export interface Gap {
  requirement: string;
  isBlocker: boolean;
  mitigation: string;
}

export interface Story {
  id: string;
  requirement: string;
  situation: string;
  task: string;
  action: string;
  result: string;
  reflection: string;
}

export interface ScanResult {
  jobs: ScannedJob[];
  errors: string[];
}

export interface ScannedJob {
  company: string;
  title: string;
  url: string;
  source: string;
  location?: string;
  salary?: string;
}

export interface CVGenerationOptions {
  template?: string;
  includePhoto?: boolean;
  colorScheme?: string;
}