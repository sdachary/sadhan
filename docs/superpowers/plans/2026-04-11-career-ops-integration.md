# Unnati + Career-Ops Integration Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Integrate Career-Ops features (job evaluation, CV generation, portal scanning, batch processing) into Unnati via API-based architecture

**Architecture:** API-Based Integration - Career-Ops modes become callable APIs, Unnati handles UI and database

**Tech Stack:** Next.js 15, React, Supabase, Prisma, Puppeteer, Cloudflare Workers

---

## File Structure

```
/home/deepak/Work/unnati/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── evaluate/
│   │   │   │   └── route.ts          # NEW - Job evaluation endpoint
│   │   │   ├── scan/
│   │   │   │   └── route.ts          # NEW - Portal scanner endpoint
│   │   │   ├── cv/
│   │   │   │   └── generate/
│   │   │   │       └── route.ts     # NEW - CV generation endpoint
│   │   │   └── batch/
│   │   │       └── route.ts         # NEW - Batch processing endpoint
│   │   │
│   │   ├── dashboard/
│   │   │   └── page.tsx             # MODIFY - Add new actions
│   │   ├── cv/
│   │   │   └── page.tsx             # NEW - CV generator UI
│   │   └── evaluate/
│   │       └── [id]/
│   │           └── page.tsx        # NEW - Evaluation detail view
│   │
│   └── lib/
│       └── career-ops/
│           ├── evaluate.ts          # NEW - Evaluation logic
│           ├── scan.ts              # NEW - Portal scanning logic
│           ├── cv.ts                # NEW - CV generation logic
│           ├── config.ts            # NEW - Career-Ops config loader
│           └── types.ts             # NEW - Shared types
│
├── career-ops/                      # EXISTING - Keep as-is
│   ├── modes/
│   ├── config/
│   ├── templates/
│   └── generate-pdf.mjs
│
├── prisma/
│   └── schema.prisma                # MODIFY - Add new fields/tables
│
└── docs/superpowers/
    └── specs/
        └── 2026-04-11-career-ops-integration-design.md
```

---

## Task 1: Database Schema Updates

**Files:**
- Modify: `/home/deepak/Work/unnati/prisma/schema.prisma`

- [ ] **Step 1: Update Application model with new fields**

Run: Read current schema.prisma

Add these fields to the Application model:
```prisma
model Application {
  // ... existing fields
  matchScore      Int?       // from evaluation (0-100)
  evaluationData  Json?      // full evaluation result
  cvGeneratedAt   DateTime?  // when tailored CV was generated
  evaluationAt    DateTime?  // when evaluated
}
```

- [ ] **Step 2: Add new Job model for scanned jobs**

Add new model after Application:
```prisma
model Job {
  id            String    @id @default(uuid())
  userId        String
  companyName   String
  jobTitle      String
  jobUrl        String    @unique
  source        String?   // which portal (e.g., "linkedin", "indeed")
  status        String    @default("FOUND")
  matchScore    Int?
  location      String?
  salaryRange   String?
  description   String?
  evaluatedAt   DateTime?
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt

  @@index([userId])
  @@index([status])
  @@index([jobUrl])
}
```

- [ ] **Step 3: Add profile config fields to UserProfile**

Add these fields to UserProfile:
```prisma
model UserProfile {
  // ... existing fields
  careerOpsConfig Json?     // stores profile.yml data
  targetRoles      String[] // from config/profile.yml
  archetypes       Json?    // career archetypes
}
```

- [ ] **Step 4: Run Prisma migration**

Run: `cd /home/deepak/Work/unnati && npx prisma generate && npx prisma migrate dev --name add_career_ops_fields`

---

## Task 2: Career-Ops Library (Core Logic)

**Files:**
- Create: `/home/deepak/Work/unnati/src/lib/career-ops/types.ts`
- Create: `/home/deepak/Work/unnati/src/lib/career-ops/config.ts`
- Create: `/home/deepak/Work/unnati/src/lib/career-ops/evaluate.ts`
- Create: `/home/deepak/Work/unnati/src/lib/career-ops/scan.ts`
- Create: `/home/deepak/Work/unnati/src/lib/career-ops/cv.ts`

- [ ] **Step 1: Create types.ts with shared interfaces**

```typescript
// /home/deepak/Work/unnati/src/lib/career-ops/types.ts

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
}

export interface Narrative {
  headline: string;
  exitStory: string;
  superpowers: string[];
  proofPoints: ProofPoint[];
}

export interface ProofPoint {
  name: string;
  url: string;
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
```

- [ ] **Step 2: Create config.ts to load Career-Ops config**

```typescript
// /home/deepak/Work/unnati/src/lib/career-ops/config.ts
import fs from 'fs';
import path from 'path';
import type { CareerOpsConfig } from './types';

const CAREEROPS_DIR = path.join(process.cwd(), 'career-ops');

export function getCareerOpsConfig(userId: string): CareerOpsConfig | null {
  // First try to load from DB (user-specific config)
  // Fall back to file-based config for now
  
  const profilePath = path.join(CAREEROPS_DIR, 'config', 'profile.yml');
  
  if (!fs.existsSync(profilePath)) {
    return null;
  }
  
  // Parse YAML manually (or use yaml package)
  const yaml = fs.readFileSync(profilePath, 'utf-8');
  return parseYAML(yaml);
}

function parseYAML(yaml: string): CareerOpsConfig {
  // Simple YAML parser for profile.yml structure
  // In production, use 'yaml' npm package
  const config: any = {};
  
  const lines = yaml.split('\n');
  let currentSection: string | null = null;
  
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    
    if (trimmed.endsWith(':') && !trimmed.includes(' ')) {
      currentSection = trimmed.slice(0, -1);
      config[currentSection] = {};
      continue;
    }
    
    if (currentSection && trimmed.includes(':')) {
      const [key, ...valueParts] = trimmed.split(':');
      const value = valueParts.join(':').trim().replace(/^["']|["']$/g, '');
      
      if (key.trim() && value) {
        (config[currentSection] as any)[key.trim()] = value;
      }
    }
  }
  
  return config as CareerOpsConfig;
}

export function getPortalsConfig(): any {
  const portalsPath = path.join(CAREEROPS_DIR, 'portals.yml');
  
  if (!fs.existsSync(portalsPath)) {
    return null;
  }
  
  const yaml = fs.readFileSync(portalsPath, 'utf-8');
  return parseYAML(yaml);
}
```

- [ ] **Step 3: Create evaluate.ts with job evaluation logic**

```typescript
// /home/deepak/Work/unnati/src/lib/career-ops/evaluate.ts
import type { CareerOpsConfig, EvaluationResult, Gap, Story } from './types';

export async function evaluateJob(
  jobUrl: string,
  jobDescription: string,
  config: CareerOpsConfig
): Promise<EvaluationResult> {
  // 1. Detect archetype from job description
  const archetype = detectArchetype(jobDescription, config.targetRoles.archetypes);
  
  // 2. Calculate match score
  const matchScore = calculateMatchScore(jobDescription, config);
  
  // 3. Identify gaps
  const gaps = identifyGaps(jobDescription, config);
  
  // 4. Generate stories based on archetype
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

function detectArchetype(jobDescription: string, archetypes: any[]): any {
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
  
  let matches = 0;
  for (const skill of skills) {
    if (lower.includes(skill.toLowerCase())) matches++;
  }
  
  const baseScore = (matches / Math.max(skills.length, 1)) * 100;
  return Math.min(Math.round(baseScore + 20), 100); // Boost for similar roles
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

function generateMitigation(requirement: string): string {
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

function generateStories(archetype: any, jobDescription: string): Story[] {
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

function generateTLDR(archetype: any, score: number): string {
  return `${archetype?.name || 'AI/ML Engineer'} role with ${score}% match - ${score >= 70 ? 'Strong fit' : score >= 50 ? 'Moderate fit' : 'Weak fit'}`;
}

function generateLevelStrategy(archetype: any, config: CareerOpsConfig): string {
  return `Position as ${archetype?.level || 'Senior'} based on experience. Highlight ${config.narrative?.superpowers?.[0] || 'technical skills'}.`;
}

function generateCVChanges(gaps: Gap[]): string[] {
  return gaps.slice(0, 5).map(gap => `Add "${gap.requirement}" to skills section`);
}

function generateLinkedInChanges(archetype: any): string[] {
  return [
    `Update headline to include "${archetype?.name || 'AI Engineer'}"`,
    'Add relevant keywords to About section',
  ];
}
```

- [ ] **Step 4: Create scan.ts for portal scanning**

```typescript
// /home/deepak/Work/unnati/src/lib/career-ops/scan.ts
import type { ScanResult, ScannedJob } from './types';

interface PortalConfig {
  name: string;
  searchUrl: string;
  selectors: {
    title: string;
    company: string;
    url: string;
    location?: string;
    salary?: string;
  };
}

export async function scanPortals(
  portals: PortalConfig[],
  keywords: string[]
): Promise<ScanResult> {
  const allJobs: ScannedJob[] = [];
  const errors: string[] = [];
  
  for (const portal of portals) {
    try {
      const jobs = await scanPortal(portal, keywords);
      allJobs.push(...jobs);
    } catch (error) {
      errors.push(`Failed to scan ${portal.name}: ${error}`);
    }
  }
  
  // Deduplicate by URL
  const seen = new Set<string>();
  const deduped = allJobs.filter(job => {
    if (seen.has(job.url)) return false;
    seen.add(job.url);
    return true;
  });
  
  return { jobs: deduped, errors };
}

async function scanPortal(
  portal: PortalConfig,
  keywords: string[]
): Promise<ScannedJob[]> {
  const query = keywords.join(' ');
  const url = portal.searchUrl.replace('{query}', encodeURIComponent(query));
  
  // In production, use proper scraping (Playwright/Puppeteer)
  // For now, return empty - implement with actual scraping
  console.log(`Scanning ${portal.name}: ${url}`);
  
  return [];
}

export function getDefaultPortals(): PortalConfig[] {
  return [
    {
      name: 'linkedin',
      searchUrl: 'https://www.linkedin.com/jobs/search/?keywords={query}',
      selectors: {
        title: '.job-card-list__title',
        company: '.job-card-container__company-name',
        url: '.job-card-list__title a',
      },
    },
    {
      name: 'indeed',
      searchUrl: 'https://www.indeed.com/jobs?q={query}',
      selectors: {
        title: '.jobTitle',
        company: '.companyName',
        url: '.jobTitle a',
      },
    },
    {
      name: 'glassdoor',
      searchUrl: 'https://www.glassdoor.com/Job/jobs.htm?sc.keyword={query}',
      selectors: {
        title: '.jobLink',
        company: '.employerName',
        url: '.jobLink',
      },
    },
  ];
}
```

- [ ] **Step 5: Create cv.ts for CV generation**

```typescript
// /home/deepak/Work/unnati/src/lib/career-ops/cv.ts
import fs from 'fs';
import path from 'path';
import type { CareerOpsConfig, CVGenerationOptions } from './types';

const CAREEROPS_DIR = path.join(process.cwd(), 'career-ops');

export async function generateCV(
  config: CareerOpsConfig,
  options: CVGenerationOptions = {}
): Promise<Buffer> {
  // 1. Load template
  const templatePath = path.join(CAREEROPS_DIR, 'templates', 'cv-template.html');
  let template = fs.readFileSync(templatePath, 'utf-8');
  
  // 2. Inject profile data
  template = injectProfileData(template, config);
  
  // 3. Apply options
  template = applyOptions(template, options);
  
  // 4. In production: render to PDF using Puppeteer
  // For now, return HTML as buffer
  return Buffer.from(template, 'utf-8');
}

function injectProfileData(template: string, config: CareerOpsConfig): string {
  const { candidate, narrative, targetRoles } = config;
  
  let result = template
    .replace(/{{name}}/g, candidate.fullName)
    .replace(/{{email}}/g, candidate.email)
    .replace(/{{phone}}/g, candidate.phone || '')
    .replace(/{{location}}/g, candidate.location)
    .replace(/{{linkedin}}/g, candidate.linkedin || '')
    .replace(/{{github}}/g, candidate.github || '')
    .replace(/{{portfolio}}/g, candidate.portfolioUrl || '')
    .replace(/{{headline}}/g, narrative?.headline || '')
    .replace(/{{summary}}/g, narrative?.exitStory || '')
    .replace(/{{targetRoles}}/g, targetRoles?.primary?.join(', ') || '');
  
  // Inject skills
  const skillsHtml = (narrative?.superpowers || [])
    .map(s => `<span class="skill">${s}</span>`)
    .join('\n');
  result = result.replace(/{{skills}}/g, skillsHtml);
  
  // Inject proof points
  const proofPointsHtml = (narrative?.proofPoints || [])
    .map(p => `<li><strong>${p.name}</strong>: ${p.heroMetric}</li>`)
    .join('\n');
  result = result.replace(/{{proofPoints}}/g, proofPointsHtml);
  
  return result;
}

function applyOptions(template: string, options: CVGenerationOptions): string {
  let result = template;
  
  if (options.colorScheme) {
    result = result.replace(/{{colorScheme}}/g, options.colorScheme);
  }
  
  if (options.includePhoto === false) {
    result = result.replace(/{{photo}}/g, '');
  }
  
  return result;
}

export function getAvailableTemplates(): string[] {
  const templatesDir = path.join(CAREEROPS_DIR, 'templates');
  return fs.readdirSync(templatesDir)
    .filter(f => f.endsWith('.html'))
    .map(f => f.replace('.html', ''));
}
```

- [ ] **Step 6: Commit all new library files**

Run:
```bash
cd /home/deepak/Work/unnati
git add src/lib/career-ops/
git commit -m "feat(career-ops): add core library with evaluate, scan, cv modules"
```

---

## Task 3: API Routes

**Files:**
- Create: `/home/deepak/Work/unnati/src/app/api/evaluate/route.ts`
- Create: `/home/deepak/Work/unnati/src/app/api/scan/route.ts`
- Create: `/home/deepak/Work/unnati/src/app/api/cv/generate/route.ts`
- Create: `/home/deepak/Work/unnati/src/app/api/batch/route.ts`

- [ ] **Step 1: Create evaluate API endpoint**

```typescript
// /home/deepak/Work/unnati/src/app/api/evaluate/route.ts
import { NextResponse } from "next/server";
import { evaluateJob } from "@/lib/career-ops/evaluate";
import { getCareerOpsConfig } from "@/lib/career-ops/config";
import { getSupabase } from "@/lib/supabase";

export const runtime = "edge";

export async function POST(request: Request) {
  try {
    const { jobUrl, jobDescription, applicationId } = await request.json();
    
    if (!jobUrl && !jobDescription) {
      return NextResponse.json(
        { error: "Either jobUrl or jobDescription is required" },
        { status: 400 }
      );
    }
    
    // Get user's Career-Ops config
    const config = getCareerOpsConfig('default');
    if (!config) {
      return NextResponse.json(
        { error: "Career-Ops not configured. Please set up your profile first." },
        { status: 400 }
      );
    }
    
    // Evaluate the job
    const result = await evaluateJob(jobUrl || '', jobDescription || '', config);
    
    // If applicationId provided, update the application with evaluation
    if (applicationId) {
      const supabase = getSupabase();
      if (supabase) {
        await supabase
          .from('applications')
          .update({
            match_score: result.matchScore,
            evaluation_data: result,
            evaluation_at: new Date().toISOString(),
          })
          .eq('id', applicationId);
      }
    }
    
    return NextResponse.json({
      success: true,
      evaluation: result,
    });
    
  } catch (error: any) {
    console.error("Evaluation error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to evaluate job" },
      { status: 500 }
    );
  }
}
```

- [ ] **Step 2: Create scan API endpoint**

```typescript
// /home/deepak/Work/unnati/src/app/api/scan/route.ts
import { NextResponse } from "next/server";
import { scanPortals, getDefaultPortals } from "@/lib/career-ops/scan";
import { getCareerOpsConfig } from "@/lib/career-ops/config";
import { getSupabase } from "@/lib/supabase";

export const runtime = "edge";

export async function POST(request: Request) {
  try {
    const { keywords, portals } = await request.json();
    
    const config = getCareerOpsConfig('default');
    const searchKeywords = keywords || config?.targetRoles?.primary || ['AI Engineer', 'ML Engineer'];
    const searchPortals = portals || getDefaultPortals();
    
    // Run the scan
    const result = await scanPortals(searchPortals, searchKeywords);
    
    // Save jobs to database
    const supabase = getSupabase();
    if (supabase && result.jobs.length > 0) {
      const jobsToInsert = result.jobs.map(job => ({
        company_name: job.company,
        job_title: job.title,
        job_url: job.url,
        source: job.source,
        location: job.location || null,
        salary_range: job.salary || null,
        status: 'FOUND',
      }));
      
      const { error } = await supabase
        .from('jobs')
        .upsert(jobsToInsert, { onConflict: 'job_url' });
      
      if (error) {
        console.error("Failed to save jobs:", error);
      }
    }
    
    return NextResponse.json({
      success: true,
      jobs: result.jobs,
      count: result.jobs.length,
      errors: result.errors,
    });
    
  } catch (error: any) {
    console.error("Scan error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to scan portals" },
      { status: 500 }
    );
  }
}
```

- [ ] **Step 3: Create CV generate API endpoint**

```typescript
// /home/deepak/Work/unnati/src/app/api/cv/generate/route.ts
import { NextResponse } from "next/server";
import { generateCV } from "@/lib/career-ops/cv";
import { getCareerOpsConfig } from "@/lib/career-ops/config";

export const runtime = "edge";

export async function POST(request: Request) {
  try {
    const { template, includePhoto, colorScheme } = await request.json();
    
    const config = getCareerOpsConfig('default');
    if (!config) {
      return NextResponse.json(
        { error: "Career-Ops not configured. Please set up your profile first." },
        { status: 400 }
      );
    }
    
    const result = await generateCV(config, {
      template,
      includePhoto,
      colorScheme,
    });
    
    // In production: upload to storage and return URL
    // For now, return base64
    return NextResponse.json({
      success: true,
      cv: result.toString('base64'),
      format: 'html', // or 'pdf' when Puppeteer is integrated
    });
    
  } catch (error: any) {
    console.error("CV generation error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to generate CV" },
      { status: 500 }
    );
  }
}
```

- [ ] **Step 4: Create batch API endpoint**

```typescript
// /home/deepak/Work/unnati/src/app/api/batch/route.ts
import { NextResponse } from "next/server";
import { evaluateJob } from "@/lib/career-ops/evaluate";
import { getCareerOpsConfig } from "@/lib/career-ops/config";
import { getSupabase } from "@/lib/supabase";

export const runtime = "edge";

export async function POST(request: Request) {
  try {
    const { urls } = await request.json();
    
    if (!urls || !Array.isArray(urls) || urls.length === 0) {
      return NextResponse.json(
        { error: "urls array is required" },
        { status: 400 }
      );
    }
    
    const config = getCareerOpsConfig('default');
    if (!config) {
      return NextResponse.json(
        { error: "Career-Ops not configured" },
        { status: 400 }
      );
    }
    
    const results = [];
    const supabase = getSupabase();
    
    for (const url of urls) {
      try {
        const evaluation = await evaluateJob(url, '', config);
        results.push({ url, success: true, evaluation });
        
        // Add to applications table
        if (supabase) {
          await supabase
            .from('applications')
            .insert({
              job_url: url,
              job_title: evaluation.tldr,
              company_name: 'Batch Import',
              status: 'EVALUATED',
              match_score: evaluation.matchScore,
              evaluation_data: evaluation,
              evaluation_at: new Date().toISOString(),
            });
        }
      } catch (error: any) {
        results.push({ url, success: false, error: error.message });
      }
    }
    
    return NextResponse.json({
      success: true,
      results,
      processed: results.filter(r => r.success).length,
      failed: results.filter(r => !r.success).length,
    });
    
  } catch (error: any) {
    console.error("Batch error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to process batch" },
      { status: 500 }
    );
  }
}
```

- [ ] **Step 5: Commit API routes**

Run:
```bash
cd /home/deepak/Work/unnati
git add src/app/api/evaluate/ src/app/api/scan/ src/app/api/cv/ src/app/api/batch/
git commit -m "feat(api): add career-ops API endpoints"
```

---

## Task 4: UI Updates

**Files:**
- Modify: `/home/deepak/Work/unnati/src/app/page.tsx`
- Create: `/home/deepak/Work/unnati/src/app/dashboard/page.tsx`
- Create: `/home/deepak/Work/unnati/src/app/cv/page.tsx`
- Create: `/home/deepak/Work/unnati/src/app/evaluate/[id]/page.tsx`

- [ ] **Step 1: Create dashboard page with new actions**

```typescript
// /home/deepak/Work/unnati/src/app/dashboard/page.tsx
"use client";

import { useState } from "react";
import { Briefcase, FileText, Search, Upload, Sparkles } from "lucide-react";

export default function DashboardPage() {
  const [evaluating, setEvaluating] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [generatingCv, setGeneratingCv] = useState(false);
  const [jobUrl, setJobUrl] = useState("");
  const [result, setResult] = useState<any>(null);

  const handleEvaluate = async () => {
    if (!jobUrl) return;
    setEvaluating(true);
    try {
      const res = await fetch("/api/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jobUrl }),
      });
      const data = await res.json();
      setResult(data.evaluation);
    } catch (error) {
      console.error(error);
    } finally {
      setEvaluating(false);
    }
  };

  const handleScan = async () => {
    setScanning(true);
    try {
      await fetch("/api/scan", { method: "POST" });
    } catch (error) {
      console.error(error);
    } finally {
      setScanning(false);
    }
  };

  const handleGenerateCV = async () => {
    setGeneratingCv(true);
    try {
      const res = await fetch("/api/cv/generate", { method: "POST" });
      const data = await res.json();
      if (data.cv) {
        // Open in new tab or download
        const blob = new Blob([atob(data.cv)], { type: "text/html" });
        const url = URL.createObjectURL(blob);
        window.open(url, "_blank");
      }
    } catch (error) {
      console.error(error);
    } finally {
      setGeneratingCv(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-8">Career Dashboard</h1>
      
      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <button
          onClick={handleScan}
          disabled={scanning}
          className="p-6 border rounded-lg hover:bg-gray-50 transition flex flex-col items-center gap-2"
        >
          <Search className="w-8 h-8" />
          <span>{scanning ? "Scanning..." : "Scan Jobs"}</span>
        </button>
        
        <button
          onClick={handleGenerateCV}
          disabled={generatingCv}
          className="p-6 border rounded-lg hover:bg-gray-50 transition flex flex-col items-center gap-2"
        >
          <FileText className="w-8 h-8" />
          <span>{generatingCv ? "Generating..." : "Generate CV"}</span>
        </button>
        
        <a
          href="/applications"
          className="p-6 border rounded-lg hover:bg-gray-50 transition flex flex-col items-center gap-2"
        >
          <Briefcase className="w-8 h-8" />
          <span>View Applications</span>
        </a>
      </div>
      
      {/* Evaluate Section */}
      <div className="border rounded-lg p-6">
        <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
          <Sparkles className="w-5 h-5" />
          Evaluate Job
        </h2>
        
        <div className="flex gap-2 mb-4">
          <input
            type="url"
            value={jobUrl}
            onChange={(e) => setJobUrl(e.target.value)}
            placeholder="Paste job URL here..."
            className="flex-1 p-3 border rounded-lg"
          />
          <button
            onClick={handleEvaluate}
            disabled={evaluating || !jobUrl}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg disabled:opacity-50"
          >
            {evaluating ? "Evaluating..." : "Evaluate"}
          </button>
        </div>
        
        {result && (
          <div className="mt-4 p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center justify-between mb-4">
              <span className="text-lg font-semibold">Match Score</span>
              <span className={`text-2xl font-bold ${
                result.matchScore >= 70 ? "text-green-600" :
                result.matchScore >= 50 ? "text-yellow-600" : "text-red-600"
              }`}>
                {result.matchScore}%
              </span>
            </div>
            <p className="text-gray-600">{result.tldr}</p>
          </div>
        )}
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Create CV generator page**

```typescript
// /home/deepak/Work/unnati/src/app/cv/page.tsx
"use client";

import { useState } from "react";
import { FileText, Download, Loader2 } from "lucide-react";

export default function CVPage() {
  const [generating, setGenerating] = useState(false);
  const [cvHtml, setCvHtml] = useState<string | null>(null);

  const handleGenerate = async (template?: string) => {
    setGenerating(true);
    try {
      const res = await fetch("/api/cv/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ template }),
      });
      const data = await res.json();
      if (data.cv) {
        setCvHtml(atob(data.cv));
      }
    } catch (error) {
      console.error(error);
    } finally {
      setGenerating(false);
    }
  };

  const handleDownload = () => {
    if (!cvHtml) return;
    const blob = new Blob([cvHtml], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "cv.html";
    a.click();
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-8">CV Generator</h1>
      
      {!cvHtml ? (
        <div className="space-y-4">
          <p className="text-gray-600">
            Generate a tailored CV based on your Career-Ops profile.
          </p>
          
          <button
            onClick={() => handleGenerate()}
            disabled={generating}
            className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg disabled:opacity-50"
          >
            {generating ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileText className="w-4 h-4" />}
            {generating ? "Generating..." : "Generate CV"}
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex gap-2">
            <button
              onClick={handleDownload}
              className="flex items-center gap-2 px-6 py-3 bg-green-600 text-white rounded-lg"
            >
              <Download className="w-4 h-4" />
              Download HTML
            </button>
            <button
              onClick={() => setCvHtml(null)}
              className="px-6 py-3 border rounded-lg"
            >
              Generate New
            </button>
          </div>
          
          <div className="border rounded-lg p-4 bg-white">
            <iframe
              srcDoc={cvHtml}
              className="w-full h-[600px] border"
              title="CV Preview"
            />
          </div>
        </div>
      )}
    </div>
  );
}
```

- [ ] **Step 3: Create evaluation detail page**

```typescript
// /home/deepak/Work/unnati/src/app/evaluate/[id]/page.tsx
"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";

interface EvaluationData {
  archetype: string;
  domain: string;
  function: string;
  seniority: string;
  remote: string;
  tldr: string;
  matchScore: number;
  cvMatch: {
    matched: string[];
    gaps: any[];
  };
  levelStrategy: {
    detected: string;
    plan: string;
  };
  stories: any[];
}

export default function EvaluateDetailPage() {
  const params = useParams();
  const id = params.id;
  
  const [loading, setLoading] = useState(true);
  const [evaluation, setEvaluation] = useState<EvaluationData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchEvaluation = async () => {
      try {
        const res = await fetch(`/api/applications/${id}`);
        const data = await res.json();
        
        if (data.evaluation_data) {
          setEvaluation(data.evaluation_data);
        } else {
          setError("No evaluation data found");
        }
      } catch (err) {
        setError("Failed to load evaluation");
      } finally {
        setLoading(false);
      }
    };
    
    if (id) fetchEvaluation();
  }, [id]);

  if (loading) return <div className="p-6">Loading...</div>;
  if (error) return <div className="p-6 text-red-600">{error}</div>;
  if (!evaluation) return <div className="p-6">No data</div>;

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Job Evaluation</h1>
        <p className="text-gray-600">{evaluation.tldr}</p>
      </div>
      
      {/* Score */}
      <div className="border rounded-lg p-6 mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold">Match Score</h2>
            <p className="text-gray-600">{evaluation.archetype} • {evaluation.seniority}</p>
          </div>
          <div className={`text-4xl font-bold ${
            evaluation.matchScore >= 70 ? "text-green-600" :
            evaluation.matchScore >= 50 ? "text-yellow-600" : "text-red-600"
          }`}>
            {evaluation.matchScore}%
          </div>
        </div>
      </div>
      
      {/* Matched & Gaps */}
      <div className="grid grid-cols-2 gap-6 mb-6">
        <div className="border rounded-lg p-4">
          <h3 className="font-semibold mb-2">Matched</h3>
          <ul className="space-y-1">
            {evaluation.cvMatch.matched.map((item, i) => (
              <li key={i} className="text-green-600">✓ {item}</li>
            ))}
          </ul>
        </div>
        <div className="border rounded-lg p-4">
          <h3 className="font-semibold mb-2">Gaps</h3>
          <ul className="space-y-1">
            {evaluation.cvMatch.gaps.map((gap, i) => (
              <li key={i} className={`text-sm ${gap.isBlocker ? "text-red-600" : "text-yellow-600"}`}>
                {gap.requirement}
              </li>
            ))}
          </ul>
        </div>
      </div>
      
      {/* Stories */}
      <div className="border rounded-lg p-4">
        <h3 className="font-semibold mb-4">STAR Stories</h3>
        {evaluation.stories.map((story, i) => (
          <div key={i} className="mb-4 p-3 bg-gray-50 rounded">
            <p className="font-medium">{story.requirement}</p>
            <p className="text-sm text-gray-600 mt-1">{story.situation}</p>
            <p className="text-sm text-gray-600">{story.action}</p>
            <p className="text-sm text-gray-600">{story.result}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
```

- [ ] **Step 4: Commit UI changes**

Run:
```bash
cd /home/deepak/Work/unnati
git add src/app/dashboard/ src/app/cv/ src/app/evaluate/
git commit -m "feat(ui): add dashboard, cv generator, and evaluation pages"
```

---

## Task 5: Build & Test

**Files:**
- Test: `/home/deepak/Work/unnati` build

- [ ] **Step 1: Run TypeScript check**

Run: `cd /home/deepak/Work/unnati && npx tsc --noEmit`

Expected: No errors (or fix any type errors)

- [ ] **Step 2: Run build**

Run: `cd /home/deepak/Work/unnati && npm run build`

Expected: Build completes successfully

- [ ] **Step 3: Commit schema and build**

Run:
```bash
cd /home/deepak/Work/unnati
git add prisma/schema.prisma
git commit -m "chore: add career-ops database schema"
```

---

## Task 6: Documentation

**Files:**
- Create: `/home/deepak/Work/unnati/docs/career-ops-setup.md`

- [ ] **Step 1: Create setup documentation**

```markdown
# Career-Ops Setup Guide

## Prerequisites

1. Supabase project running
2. Cloudflare Pages deployment (optional)

## Configuration

### 1. Profile Setup

Edit `career-ops/config/profile.yml`:

```yaml
candidate:
  full_name: "Your Name"
  email: "you@example.com"
  location: "City, Country"

target_roles:
  primary:
    - "AI Engineer"
    - "ML Engineer"

narrative:
  headline: "Your headline"
  exit_story: "Your story"
  superpowers:
    - "Skill 1"
    - "Skill 2"
```

### 2. Portals Setup

Edit `career-ops/portals.yml` to configure job search sources.

## API Endpoints

### POST /api/evaluate

Evaluate a job posting:

```bash
curl -X POST https://your-site.com/api/evaluate \
  -H "Content-Type: application/json" \
  -d '{"jobUrl": "https://..."}'
```

### POST /api/scan

Scan portals for new jobs:

```bash
curl -X POST https://your-site.com/api/scan \
  -H "Content-Type: application/json" \
  -d '{"keywords": ["AI Engineer"]}'
```

### POST /api/cv/generate

Generate CV:

```bash
curl -X POST https://your-site.com/api/cv/generate
```

### POST /api/batch

Process multiple URLs:

```bash
curl -X POST https://your-site.com/api/batch \
  -H "Content-Type: application/json" \
  -d '{"urls": ["url1", "url2", "url3"]}'
```
```

- [ ] **Step 2: Commit docs**

Run:
```bash
cd /home/deepak/Work/unnati
git add docs/
git commit -m "docs: add career-ops setup guide"
```

---

## Summary

| Task | Status |
|------|--------|
| Task 1: Database Schema | 4 steps |
| Task 2: Career-Ops Library | 6 steps |
| Task 3: API Routes | 5 steps |
| Task 4: UI Updates | 4 steps |
| Task 5: Build & Test | 3 steps |
| Task 6: Documentation | 2 steps |

**Total: 24 steps**