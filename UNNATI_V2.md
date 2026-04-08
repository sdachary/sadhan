# Unnati V2 - Career Acceleration Platform

> AI-powered job search automation for non-technical users. Zero local dependencies, fully serverless.

---

## Quick Start Checklist

Before starting implementation, collect these API keys:

### Required (All Free Tier)

- [ ] **Cloudflare Account**
  - [ ] Workers enabled
  - [ ] R2 bucket created
  - [ ] Queues enabled
  - [ ] Workers AI enabled
- [ ] **Supabase Account**
  - [ ] Project created
  - [ ] Database schema deployed
  - [ ] API keys generated
- [ ] **AI Provider API Keys**
  - [ ] Workers AI token
  - [ ] Groq API key
  - [ ] OpenRouter API key
- [ ] **Job APIs**
  - [ ] Adzuna API keys
  - [ ] SerpAPI key (optional)

### Optional (For Heavy Compute)

- [ ] **Beam.cloud** ($30 free credits)
  - [ ] Account created
  - [ ] API key generated
- [ ] **InstaVM** ($50 free credits)
  - [ ] Account created
  - [ ] API key generated

---

## 📊 Implementation Progress

> **Last Updated:** April 8, 2026
> **Overall Progress:** 12/130 tasks (9%)

### Phase Status
| Phase | Status | Completed | Total |
|-------|--------|-----------|-------|
| 1: Foundation | ✅ COMPLETE | 14 | 14 |
| 2: Onboarding | ⏳ Pending | 0 | 33 |
| 3: AI | ⏳ Pending | 0 | 15 |
| 4: Discovery | ⏳ Pending | 0 | 15 |
| 5: Automation | ⏳ Pending | 0 | 12 |
| 6: PDF | ⏳ Pending | 0 | 10 |
| 7: Interview | ⏳ Pending | 0 | 8 |
| 8: Polish | ⏳ Pending | 0 | 14 |
| 9: Launch | ⏳ Pending | 0 | 9 |
| **OVERALL** | **~11%** | **14** | **130** |

### Completed Deliverables (Apr 8, 2026)

#### Phase 1 - Foundation & Database ✅ COMPLETE

**Database Schema:**
- ✅ `prisma/schema.prisma` - 4 models with UUIDs, relations, indexes
- ✅ Supabase tables: UserProfile, Application, AiCache, Activity
- ✅ RLS policies (basic)

**TypeScript Types:**
- ✅ `src/lib/types.ts` - Full type definitions for all tables

**Environment & Config:**
- ✅ `.env.example` - All API keys documented
- ✅ `src/lib/env.ts` - Environment validation module
- ✅ `src/lib/db-test.ts` - Database connection test

**API Routes - Auth:**
- ✅ `src/app/api/auth/route.ts` - POST (signup, login, logout)

**API Routes - Profile:**
- ✅ `src/app/api/profile/route.ts` - GET, POST, PUT
- ✅ `src/app/api/profile/preferences/route.ts` - POST

**API Routes - Applications:**
- ✅ `src/app/api/applications/route.ts` - GET (list), POST (create with dedup), DELETE
- ✅ `src/app/api/applications/[id]/route.ts` - GET, PUT, DELETE single

**API Routes - Notifications:**
- ✅ `src/app/api/notifications/route.ts` - GET, POST
- ✅ `src/app/api/notifications/read/route.ts` - PUT (mark read)
- ✅ `src/app/api/notifications/unread-count/route.ts` - GET count
- ✅ `src/lib/activities.ts` - Helper functions

**API Routes - AI:**
- ✅ `src/app/api/ai-cache/route.ts` - GET, POST, DELETE
- ✅ `src/lib/ai-cache.ts` - Caching utilities
- ✅ `src/lib/ai/orchestrator.ts` - Multi-provider AI routing
- ✅ `src/lib/ai/prompts.ts` - AI prompt templates

**Storage:**
- ✅ `src/app/api/resume/upload/route.ts` - Resume upload with auto-cleanup

**Documentation:**
- ✅ `README.md` - Full documentation with API routes, setup, deployment

---

## Phase 1: COMPLETE ✅

### Next Step: Phase 2 - Onboarding & UI

**Ready to proceed with Phase 2?**

---

## Overview

Unnati V2 transforms the career-ops methodology into a browser-first experience. Users fill a simple form (roles, location, company types, sectors) and upload their resume. The system handles job discovery, matching, cover letter generation, and application tracking — all powered by free-tier AI models and serverless infrastructure.

**Core Principle:** Everything runs in the browser or on Cloudflare. No CLI, no local setup, no Claude Code dependency.

---

## Constraints (Hard Limits)

| Constraint | Limit | Solution |
|------------|-------|----------|
| **R2 Storage** | 600 MB max | Auto-cleanup: delete oldest files when limit exceeded |
| **Email Notifications** | NOT ALLOWED | In-app notifications + browser push |
| **Local Dependencies** | Zero | Pure browser + Cloudflare Workers |
| **AI Model Cost** | $0 | Workers AI (Llama) + Groq + OpenRouter |
| **Heavy Compute** | Zero cost | Ephemeral workers (see below) |

---

## Ephemeral Compute (On-Demand Workers)

For tasks that need more power (PDF generation, complex parsing, batch processing), use ephemeral compute that spins up, does the work, and self-destroys.

### Provider Comparison

| Provider | Free Tier | Best For | Cold Start | Auto-Destroy |
|----------|-----------|----------|------------|--------------|
| **Beam.cloud** | $30/month credits | GPU tasks, LLM inference | <1 sec | ✅ Yes |
| **Modal.com** | Pay per use | Python/LLM workloads | <1 sec | ✅ Yes |
| **InstaVM** | $50 credits | AI agent sandboxes | <2 sec | ✅ Yes |
| **SimpleSandbox** | Free tier | Code execution | <1 sec | ✅ Yes |
| **Cloudflare Durable Objects** | 100k/day | Stateful edge compute | ~200ms | ✅ Yes |
| **Replit Agent** | Free daily credits | Code generation, browser tasks | N/A | ✅ Yes |

### Recommended: Beam.cloud (Ephemeral Workers)

```typescript
// src/lib/beam-ephemeral.ts
import Beam from '@beam/cloud';

const beam = new Beam({
  apiKey: process.env.BEAM_API_KEY,
});

// Ephemeral worker for PDF generation
export async function generateResumePDF(html: string): Promise<Uint8Array> {
  return await beam.run(
    {
      name: 'resume-pdf-gen',
      gpu: false, // CPU-only for PDFs
      timeout: 60, // Auto-destroy after 60s
    },
    async (container) => {
      // This code runs in an isolated container
      // Container is destroyed immediately after function returns
      
      const { chromium } = await import('playwright');
      const browser = await chromium.launch();
      const page = await browser.newPage();
      
      await page.setContent(html);
      const pdf = await page.pdf({ format: 'A4' });
      
      await browser.close();
      
      return pdf; // Container auto-destroys here
    }
  );
}

// Ephemeral worker for heavy resume parsing
export async function parseResumeDeep(resumeBuffer: Buffer) {
  return await beam.run(
    {
      name: 'resume-parser',
      gpu: false,
      timeout: 30,
    },
    async () => {
      // Use PyPDF2 + AI for complex parsing
      // Much faster than Workers AI for heavy OCR
      return parsedResult;
    }
  );
}

// Alternative: InstaVM (Good for AI agent tasks)
// https://instavm.io
export async function runInstavmSandbox(code: string) {
  const response = await fetch('https://api.instavm.io/v1/run', {
    method: 'POST',
    headers: { 
      'Authorization': `Bearer ${process.env.INSTAVM_API_KEY}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      code,
      language: 'python',
      timeout: 30,
      destroy_on_completion: true // Key: auto-destroy
    })
  });
  
  const result = await response.json();
  // VM is destroyed after this call
  return result.output;
}
```

### Alternative: Cloudflare Durable Objects (Free)

```typescript
// For stateful but ephemeral tasks
export class ResumeParserDO implements DurableObject {
  async fetch(request: Request): Promise<Response> {
    // Parse resume with heavy compute
    // Object auto-destroys after idle timeout
    
    const result = await this.runHeavyParsing();
    return new Response(JSON.stringify(result));
  }
  
  private async runHeavyParsing(): Promise<ParsedResume> {
    // Use full CPU power, not Workers AI limits
    // Good for: OCR, complex PDF parsing, document conversion
  }
}
```

### Alternative: Replit Agent (Browser-Based)

For browser automation tasks (form filling, job portal scraping):

```typescript
// Trigger Replit Agent via webhook
export async function triggerFormFiller(jobUrl: string, userData: UserProfile) {
  const response = await fetch('https://replit.com/agent/webhook/...', {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${REPLIT_TOKEN}` },
    body: JSON.stringify({
      task: 'fill_job_application',
      jobUrl,
      userData,
      browser: true // Agent can control browser
    })
  });
  
  // Agent spins up, does work, self-destroys
  // Returns result
}
```

### When to Use Each

| Task | Provider | Reason |
|------|----------|--------|
| **PDF Generation** | Beam.cloud | No Puppeteer on Workers |
| **OCR/Heavy Parse** | Beam.cloud | Full CPU, no limits |
| **LLM Inference** | Workers AI/Groq | Already free, fast |
| **Form Auto-fill** | Replit Agent | Browser automation |
| **Stateful Processing** | Durable Objects | Persistent but ephemeral |
| **Batch Job Scoring** | Modal.com | Parallel processing |

---

## PDF Generation Strategy

### Why Not Puppeteer on Workers?

Cloudflare Workers run on V8 isolates with:
- ❌ No child processes (can't spawn Chrome)
- ❌ 10MB bundle size limit (Chromium is 200MB)
- ❌ No filesystem access

### Solution: Multi-Provider Approach

```typescript
// src/lib/pdf-generator.ts

type PDFResult = { success: true; url: string } | { success: false; error: string };

// Option 1: Beam.cloud (Recommended - $30 free credits)
// Best for: High quality, complex layouts
async function generatePDFBeam(html: string, filename: string): Promise<PDFResult> {
  const beam = new Beam({ apiKey: process.env.BEAM_API_KEY });
  
  const pdfBuffer = await beam.run(
    { name: 'pdf-gen', timeout: 60 },
    async () => {
      const { chromium } = require('playwright');
      const browser = await chromium.launch();
      const page = await browser.newPage();
      await page.setContent(html);
      const pdf = await page.pdf({ format: 'A4', printBackground: true });
      await browser.close();
      return pdf;
    }
  );
  
  // Upload to R2
  const key = `generated/${userId}/resumes/${filename}`;
  await env.BUCKET.put(key, pdfBuffer);
  
  return { success: true, url: env.BUCKET.publicUrl(key) };
}

// Option 2: Browser-based (No server needed)
// Best for: Simple PDFs, user downloads directly
async function generatePDFBrowser(html: string): Promise<Blob> {
  // User's browser handles PDF generation
  // Zero server cost
  const window = globalThis as unknown as Window;
  const printWindow = window.open('', '_blank');
  printWindow.document.write(html);
  printWindow.document.close();
  printWindow.print();
  // User saves PDF themselves
}

// Option 3: Cloudflare Browser Rendering (Limited)
// Best for: URL-to-PDF only, not HTML
async function generatePDFCloudflare(url: string): Promise<PDFResult> {
  // Requires Browser Rendering add-on (paid)
  // Not recommended for free tier
}
```

### Free PDF API Alternatives

| Provider | Free Tier | Notes |
|----------|-----------|-------|
| **html2pdfapi.com** | 500/month | Simple HTML-to-PDF |
| **DocRaptor** | Limited | Quality but paid |
| **VeryPDF** | Trial | Good for resumes |
| **Browser Print** | Unlimited* | Uses user's browser |

### Recommended PDF Flow

```
┌─────────────────────────────────────────────────────────────────────┐
│                     PDF GENERATION FLOW                              │
├─────────────────────────────────────────────────────────────────────┤
│                                                                     │
│  User clicks "Download Resume"                                      │
│          │                                                           │
│          ▼                                                           │
│  ┌───────────────────┐                                             │
│  │ Check PDF Cache    │ ──── Hit ────► Return cached URL           │
│  └─────────┬─────────┘                                             │
│            │ Miss                                                    │
│            ▼                                                         │
│  ┌─────────────────────────────────────────────────────────────┐   │
│  │ Generate HTML Template (Workers AI handles this fine)        │   │
│  │ - Resume layout                                              │   │
│  │ - Skills formatting                                          │   │
│  │ - ATS optimization                                           │   │
│  └────────────────────────────┬────────────────────────────────┘   │
│                               │                                     │
│                               ▼                                     │
│  ┌─────────────────────────────────────────────────────────────┐   │
│  │ If user downloads directly:                                  │   │
│  │   → Use Browser Print (FREE)                                 │   │
│  │                                                               │   │
│  │ If system needs to store PDF:                                 │   │
│  │   → Use Beam.cloud ($30 free credits)                        │   │
│  │   → Or Queue for batch processing                             │   │
│  └─────────────────────────────────────────────────────────────┘   │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘
```

---

## Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                        USER'S BROWSER                                │
│  ┌─────────────────────────────────────────────────────────────┐   │
│  │  React SPA (Next.js on Cloudflare Pages)                     │   │
│  │  - Onboarding Wizard                                          │   │
│  │  - Job Dashboard                                              │   │
│  │  - In-app Notifications (Toast + Badge)                       │   │
│  └─────────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────────────┐
│                     CLOUDFLARE INFRASTRUCTURE                        │
├─────────────────────────────────────────────────────────────────────┤
│                                                                     │
│  ┌──────────────┐    ┌──────────────┐    ┌──────────────┐          │
│  │   Pages      │    │   Workers    │    │     R2       │          │
│  │  (Frontend)  │◄──►│  (API/AI)    │◄──►│  (Storage)   │          │
│  └──────────────┘    └──────────────┘    └──────────────┘          │
│                             │                                        │
│                             ▼                                        │
│                      ┌──────────────┐    ┌──────────────┐          │
│                      │   Queues     │    │  Supabase    │          │
│                      │ (Automation) │    │  (Database)  │          │
│                      └──────────────┘    └──────────────┘          │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────────────┐
│                          AI LAYER (Free)                             │
├─────────────────────────────────────────────────────────────────────┤
│                                                                     │
│  ┌──────────────────┐  ┌──────────────────┐  ┌────────────────┐   │
│  │  Workers AI       │  │  Groq            │  │  OpenRouter    │   │
│  │  (Llama 3.1 8B)   │  │  (Llama 3.3)     │  │  (Gemini 2.0)  │   │
│  │  - Resume parsing │  │  - Job matching  │  │  - Research    │   │
│  │  - Skill extract  │  │  - Cover letters│  │  - Analysis    │   │
│  │  - 1M req/day     │  │  - 200/min      │  │  - 500/day     │   │
│  └──────────────────┘  └──────────────────┘  └────────────────┘   │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘
```

---

## Data Storage

### Supabase Schema

```sql
-- User preferences and hunt configuration
CREATE TABLE user_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  preferences JSONB NOT NULL DEFAULT '{}',
  resume_url TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Job applications
CREATE TABLE applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES user_profiles(id) ON DELETE CASCADE,
  company_name TEXT NOT NULL,
  job_title TEXT NOT NULL,
  job_url TEXT,
  status TEXT DEFAULT 'FOUND',
  match_score INTEGER,
  cover_letter TEXT,
  notes TEXT,
  applied_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- AI-generated content cache
CREATE TABLE ai_cache (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES user_profiles(id) ON DELETE CASCADE,
  cache_key TEXT NOT NULL,
  content JSONB,
  created_at TIMESTAMPTZ DEFAULT now(),
  expires_at TIMESTAMPTZ
);

-- Activity log (for notifications)
CREATE TABLE activities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES user_profiles(id) ON DELETE CASCADE,
  type TEXT NOT NULL,
  message TEXT NOT NULL,
  metadata JSONB,
  read BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now()
);
```

### R2 Storage (600 MB Limit)

**Directory Structure:**
```
r2-bucket/
├── resumes/
│   └── {user_id}/
│       └── {timestamp}_{filename}
└── generated/
    └── {user_id}/
        ├── cover_letters/
        └── resumes/
```

**Cleanup Policy (R2 Worker):**
```typescript
// Triggered when storage exceeds 600MB
// Deletes oldest files first (FIFO)

// Priority order:
// 1. Delete generated/ files older than 30 days
// 2. Delete generated/ files older than 7 days
// 3. Delete old resume versions (keep latest 3)
// 4. Delete any file until total < 600MB

const THRESHOLD_MB = 600;
const PRIORITIES = [
  { path: 'generated/', maxAge: 30 },
  { path: 'generated/', maxAge: 7 },
  { path: 'resumes/', maxAge: 90 },
];
```

---

## User Onboarding Flow

```
┌─────────────────────────────────────────────────────────────────────┐
│                         ONBOARDING WIZARD                            │
├─────────────────────────────────────────────────────────────────────┤
│                                                                     │
│  Step 1: Roles                                                      │
│  ┌─────────────────────────────────────────────────────────────┐   │
│  │  What roles interest you? (multi-select)                     │   │
│  │  [Frontend Dev] [Backend] [Full Stack] [DevOps] [Data]     │   │
│  │  + Add custom role...                                       │   │
│  └─────────────────────────────────────────────────────────────┘   │
│                                                                     │
│  Step 2: Location                                                   │
│  ┌─────────────────────────────────────────────────────────────┐   │
│  │  Preferred locations?                                       │   │
│  │  [Bangalore] [Remote] [Pune] [Mumbai] + Add more...         │   │
│  └─────────────────────────────────────────────────────────────┘   │
│                                                                     │
│  Step 3: Company Type                                              │
│  ┌─────────────────────────────────────────────────────────────┐   │
│  │  What kind of companies?                                     │   │
│  │  [ ] Startup (high growth, equity)                          │   │
│  │  [ ] Product-based (own product)                             │   │
│  │  [ ] Service-based (Wipro, TCS, etc.)                       │   │
│  │  [ ] Enterprise (FAANG, big corps)                          │   │
│  └─────────────────────────────────────────────────────────────┘   │
│                                                                     │
│  Step 4: Sectors                                                    │
│  ┌─────────────────────────────────────────────────────────────┐   │
│  │  Preferred industries?                                       │   │
│  │  [AI/ML] [Fintech] [E-commerce] [Healthcare] [SaaS]        │   │
│  └─────────────────────────────────────────────────────────────┘   │
│                                                                     │
│  Step 5: Experience                                                 │
│  ┌─────────────────────────────────────────────────────────────┐   │
│  │  Current level?                                             │   │
│  │  ( ) Fresher    ( ) 1-3 years    ( ) 3-5 years             │   │
│  │  ( ) 5-8 years  ( ) 8+ years (Staff/Principal)              │   │
│  └─────────────────────────────────────────────────────────────┘   │
│                                                                     │
│  Step 6: Resume                                                     │
│  ┌─────────────────────────────────────────────────────────────┐   │
│  │          📄 Drag & drop or click to upload                   │   │
│  │          PDF, DOC, DOCX (max 5MB)                           │   │
│  └─────────────────────────────────────────────────────────────┘   │
│                                                                     │
│  Step 7: Hunt Settings                                              │
│  ┌─────────────────────────────────────────────────────────────┐   │
│  │  Job Hunt Mode:                                              │   │
│  │  (•) Auto-apply to matched jobs (review first)               │   │
│  │  ( ) Suggest only (I apply manually)                         │   │
│  │                                                             │   │
│  │  Minimum Match Score: [70]% (jobs below this skipped)        │   │
│  └─────────────────────────────────────────────────────────────┘   │
│                                                                     │
│  Step 8: Launch                                                     │
│  ┌─────────────────────────────────────────────────────────────┐   │
│  │                                                             │   │
│  │           🚀 Ready to Start Your Hunt!                       │   │
│  │                                                             │   │
│  │  • 50+ jobs found matching your criteria                     │   │
│  │  • AI will analyze and score each one                       │   │
│  │  • Cover letters auto-generated for top matches             │   │
│  │                                                             │   │
│  └─────────────────────────────────────────────────────────────┘   │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘
```

---

## AI Orchestration Layer

### Model Routing Strategy

```typescript
// src/lib/ai-orchestrator.ts

type TaskType = 'resume_parse' | 'job_match' | 'cover_letter' | 'company_research' | 'interview_prep';

const MODEL_CONFIG = {
  resume_parse: {
    provider: 'workers-ai', // Llama 3.1 8B
    model: '@cf/meta/llama-3.1-8b-instruct',
    reason: 'Fast, local, good for extraction',
  },
  job_match: {
    provider: 'groq', // Llama 3.3 70B
    model: 'llama-3.3-70b-versatile',
    reason: 'Fast inference, high quality matching',
  },
  cover_letter: {
    provider: 'groq',
    model: 'llama-3.3-70b-versatile',
    reason: 'Long context, creative writing',
  },
  company_research: {
    provider: 'openrouter',
    model: 'google/gemini-2.0-flash-lite:free',
    reason: 'Web knowledge, analysis',
  },
  interview_prep: {
    provider: 'workers-ai',
    model: '@cf/meta/llama-3.1-8b-instruct',
    reason: 'Lightweight, fast',
  },
};

// Fallback chain: if primary fails, try next
const FALLBACK_CHAIN = {
  workers_ai: ['openrouter', 'groq'],
  groq: ['openrouter', 'workers-ai'],
  openrouter: ['workers-ai', 'groq'],
};
```

### Resume Parsing (Workers AI)

```typescript
// Input: PDF/DOC resume URL from R2
// Output: Structured JSON

interface ParsedResume {
  name: string;
  email: string;
  phone: string;
  skills: string[];
  experience: {
    title: string;
    company: string;
    duration: string;
    bullets: string[];
  }[];
  education: {
    degree: string;
    institution: string;
    year: string;
  }[];
  projects: {
    name: string;
    description: string;
    technologies: string[];
  }[];
  summary: string;
}

// Prompt sent to Workers AI (Llama 3.1)
const RESUME_PARSE_PROMPT = `
You are an expert resume parser. Extract structured data from this resume.
Return ONLY valid JSON matching this schema:

{
  "name": "string",
  "email": "string",
  "phone": "string",
  "skills": ["string"],
  "experience": [{"title": "string", "company": "string", "duration": "string", "bullets": ["string"]}],
  "education": [{"degree": "string", "institution": "string", "year": "string"}],
  "projects": [{"name": "string", "description": "string", "technologies": ["string"]}],
  "summary": "string (2-3 sentences)"
}

If a field is not found, use null. Do not add explanations.
`;
```

### Job Matching (Groq)

```typescript
// Input: ParsedResume + JobDescription
// Output: MatchScore + Reasons

interface JobMatchResult {
  score: number; // 0-100
  breakdown: {
    skills: number;
    experience: number;
    location: number;
    culture: number;
  };
  strengths: string[];
  gaps: string[];
  recommendation: 'APPLY' | 'MAYBE' | 'SKIP';
}

// Prompt sent to Groq (Llama 3.3 70B)
const JOB_MATCH_PROMPT = `
You are an expert job matching algorithm. Evaluate how well a candidate fits a job.

CANDIDATE PROFILE:
{parsed_resume}

JOB DESCRIPTION:
{job_description}

Evaluate and return ONLY JSON:
{
  "score": 0-100,
  "breakdown": {"skills": 0-100, "experience": 0-100, "location": 0-100, "culture": 0-100},
  "strengths": ["specific strength 1", "specific strength 2"],
  "gaps": ["missing requirement 1", "missing requirement 2"],
  "recommendation": "APPLY|MAYBE|SKIP"
}

Consider:
- Skill match (weighted 40%)
- Experience level match (weighted 30%)
- Location preference (weighted 15%)
- Company type fit (weighted 15%)
`;
```

### Cover Letter Generation (Groq)

```typescript
// Input: ParsedResume + JobDescription + CompanyInfo
// Output: Tailored Cover Letter

const COVER_LETTER_PROMPT = `
You are a professional career coach. Generate a tailored cover letter.

CANDIDATE:
{parsed_resume}

JOB:
{job_description}

COMPANY RESEARCH:
{company_info}

Generate a compelling, ATS-friendly cover letter (250-400 words) that:
1. Opens with a strong hook related to the role
2. Highlights 2-3 most relevant achievements
3. Addresses how they solve company's specific needs
4. Ends with a call to action

Return ONLY the cover letter text, no explanations.
`;
```

---

## Job Discovery Pipeline

### Sources (Free Tier)

| Source | API | Free Limit | Jobs/Week Est. |
|--------|-----|------------|----------------|
| **Adzuna** | REST | 1000/month | ~200 |
| **Remotive** | REST | Unlimited | ~50 |
| **RemoteOK** | REST | Unlimited | ~100 |
| **We Work Remotely** | REST | Unlimited | ~75 |
| **Jooble** | REST | 100/day | ~150 |
| **Google Jobs** | SerpAPI | 100/month | ~300 |

### Search Flow

```
┌─────────────────────────────────────────────────────────────────────┐
│                     CLOUDFLARE CRON (Hourly)                        │
├─────────────────────────────────────────────────────────────────────┤
│                                                                     │
│  1. Check for users with is_active = true                          │
│  2. For each user:                                                 │
│     │                                                               │
│     ├─► 2a. Search Adzuna (roles + location + date)                │
│     │                                                               │
│     ├─► 2b. Search Remotive (category: software)                   │
│     │                                                               │
│     ├─► 2c. Search RemoteOK (tag: remote)                         │
│     │                                                               │
│     ├─► 2d. Search We Work Remotely (category: programming)        │
│     │                                                               │
│     └─► 2e. Search Jooble (keywords)                              │
│                                                                     │
│  3. Deduplicate jobs (by URL hash)                                 │
│                                                                     │
│  4. For each unique job:                                           │
│     │                                                               │
│     ├─► 4a. Save to applications (status: FOUND)                    │
│     │                                                               │
│     ├─► 4b. AI Match Score (Groq)                                 │
│     │                                                               │
│     └─► 4c. If score >= user.threshold:                            │
│           ├─► Generate cover letter (Groq)                         │
│           ├─► Queue for review OR auto-submit (based on mode)      │
│           └─► Create activity notification                          │
│                                                                     │
│  5. Send in-app notification (badge update)                       │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘
```

### Deduplication Logic

```typescript
// Use URL + company + title hash
const jobHash = crypto
  .createHash('sha256')
  .update(`${jobUrl}|${companyName}|${jobTitle}`.toLowerCase())
  .digest('hex')
  .substring(0, 16);

// Store hash in Supabase
// Skip if hash already exists
```

---

## Auto-Cleanup System

### R2 Storage Manager

```typescript
// src/workers/storage-cleaner.ts

const STORAGE_LIMIT_MB = 600;
const BUFFER_MB = 50; // Clean when within 50MB of limit

export async function checkAndCleanup(env: Env): Promise<void> {
  const usage = await getBucketUsage(env);
  
  if (usage.totalMB < STORAGE_LIMIT_MB - BUFFER_MB) {
    return; // No cleanup needed
  }

  const targetMB = STORAGE_LIMIT_MB - 200; // Target after cleanup
  let freedMB = 0;

  // Priority 1: Delete generated files older than 30 days
  const oldGenerated = await listObjects(env, {
    prefix: 'generated/',
    olderThan: 30 * 24 * 60 * 60 * 1000,
  });
  
  for (const obj of oldGenerated) {
    if (usage.totalMB - freedMB <= targetMB) break;
    await env.BUCKET.delete(obj.key);
    freedMB += obj.sizeMB;
  }

  // Priority 2: Delete generated files older than 7 days
  const weekOldGenerated = await listObjects(env, {
    prefix: 'generated/',
    olderThan: 7 * 24 * 60 * 60 * 1000,
  });
  
  for (const obj of weekOldGenerated) {
    if (usage.totalMB - freedMB <= targetMB) break;
    await env.BUCKET.delete(obj.key);
    freedMB += obj.sizeMB;
  }

  // Priority 3: Delete old resume versions (keep latest 3 per user)
  const oldResumes = await getOldResumeVersions(env);
  
  for (const obj of oldResumes) {
    if (usage.totalMB - freedMB <= targetMB) break;
    await env.BUCKET.delete(obj.key);
    freedMB += obj.sizeMB;
  }

  // Log cleanup
  await logCleanup(freedMB);
}

// Cron: Run daily at 3 AM
export default {
  async scheduled(event: ScheduledEvent, env: Env, ctx: ExecutionContext) {
    await checkAndCleanup(env);
  }
};
```

### Notification Instead of Email

```typescript
// In-app notification system
interface Notification {
  id: string;
  user_id: string;
  type: 'job_found' | 'match_ready' | 'needs_review' | 'applied';
  title: string;
  message: string;
  action_url: string;
  created_at: Date;
  read: boolean;
}

// Browser push (optional, if user opts in)
async function sendBrowserPush(userId: string, notification: Notification) {
  // Check if user has push subscription
  const subscription = await getPushSubscription(userId);
  
  if (subscription) {
    await sendWebPush({
      endpoint: subscription.endpoint,
      keys: subscription.keys,
      payload: JSON.stringify({
        title: notification.title,
        body: notification.message,
        icon: '/icon.png',
        badge: '/badge.png',
        data: { url: notification.action_url },
      }),
    });
  }
}
```

---

## Frontend Components

### Dashboard Layout

```
┌─────────────────────────────────────────────────────────────────────┐
│  [Logo] Unnati              [🔔 3] [Settings] [Profile]             │
├─────────────────────────────────────────────────────────────────────┤
│                                                                     │
│  ┌─────────────┐  ┌─────────────────────────────────────────────┐  │
│  │             │  │                                             │  │
│  │  SIDEBAR    │  │              MAIN CONTENT                   │  │
│  │             │  │                                             │  │
│  │  📊 Dashboard│  │                                             │  │
│  │  🔍 Jobs     │  │                                             │  │
│  │  ✉️  Applied  │  │                                             │  │
│  │  ⭐ Shortlist │  │                                             │  │
│  │  📝 Interview │  │                                             │  │
│  │  📈 Analytics │  │                                             │  │
│  │             │  │                                             │  │
│  │  ─────────  │  │                                             │  │
│  │  ⚙️ Settings │  │                                             │  │
│  │  📖 Help     │  │                                             │  │
│  │             │  │                                             │  │
│  └─────────────┘  └─────────────────────────────────────────────┘  │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘
```

### Job Card Component

```
┌─────────────────────────────────────────────────────────────────────┐
│  ┌──────┐                                                           │
│  │  G   │  Goldman Sachs                                  92% Match │
│  └──────┘  Senior Full Stack Developer                              │
│            🏢 Enterprise  •  🌍 New York  •  💰 $180k-220k         │
│                                                                     │
│  Skills Match: ████████████████░░░░ 85%                           │
│                                                                     │
│  ✓ React, Node.js, AWS                                             │
│  ⚠ Missing: Kubernetes, Kafka                                      │
│                                                                     │
│  [View Details]  [Generate Cover Letter]  [Apply Now]              │
└─────────────────────────────────────────────────────────────────────┘
```

---

## API Routes

### Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/onboarding/complete` | Save user preferences & trigger initial search |
| GET | `/api/jobs` | List jobs with filters |
| GET | `/api/jobs/[id]` | Job details + AI analysis |
| POST | `/api/jobs/[id]/match` | Re-run AI matching |
| POST | `/api/jobs/[id]/cover-letter` | Generate cover letter |
| POST | `/api/jobs/[id]/apply` | Mark as applied |
| PUT | `/api/jobs/[id]/status` | Update job status |
| POST | `/api/resume/upload` | Upload resume to R2 |
| GET | `/api/notifications` | Get user notifications |
| PUT | `/api/notifications/read` | Mark notifications as read |
| GET | `/api/profile` | Get user profile |
| PUT | `/api/profile` | Update preferences |
| POST | `/api/hunt/toggle` | Start/stop job hunt |
| GET | `/api/analytics` | Dashboard stats |

---

## Cron Schedule

| Schedule | Worker | Action |
|----------|--------|--------|
| Every hour | `search-cron` | Run job discovery for active users |
| Every 6 hours | `match-cron` | Re-score new jobs against profiles |
| Daily 3 AM | `cleanup-cron` | R2 storage cleanup + log |
| Weekly Monday 9 AM | `report-cron` | Generate weekly summary |

---

## Environment Variables

```bash
# Supabase (Database)
SUPABASE_URL=https://xxx.supabase.co
SUPABASE_ANON_KEY=
SUPABASE_SERVICE_KEY=

# R2 (File Storage - 600MB limit)
R2_ACCOUNT_ID=
R2_ACCESS_KEY_ID=
R2_SECRET_ACCESS_KEY=
R2_BUCKET_NAME=

# AI Providers (Multi-model for zero cost)
WORKERS_AI_ACCOUNT_ID=
WORKERS_AI_API_TOKEN=
GROQ_API_KEY=
OPENROUTER_API_KEY=

# Job Search APIs (Free tier)
ADZUNA_APP_ID=
ADZUNA_APP_KEY=
SERPAPI_KEY=

# Ephemeral Compute (For heavy tasks)
BEAM_API_KEY=              # $30 free credits - PDF generation
INSTAVM_API_KEY=          # $50 free credits - AI agents
# REPLIT_TOKEN=           # Free daily credits - browser automation

# Cloudflare (Workers/Queues/Cron)
CLOUDFLARE_ACCOUNT_ID=
CLOUDFLARE_API_TOKEN=
```

### API Keys to Collect

| Provider | Purpose | Sign Up |
|----------|---------|---------|
| **Cloudflare** | Workers, R2, Queues | cloudflare.com |
| **Supabase** | Database | supabase.com |
| **Workers AI** | Llama 3.1 (1M/day free) | cloudflare.com/workers-ai |
| **Groq** | Llama 3.3 (200/min free) | console.groq.com |
| **OpenRouter** | Gemini 2.0 (500/day free) | openrouter.ai |
| **Adzuna** | Job search (1000/month free) | developer.adzuna.com |
| **Beam.cloud** | Ephemeral compute ($30 free) | beam.cloud |
| **InstaVM** | AI sandboxes ($50 free) | instavm.io |
SERPAPI_KEY=

# Cloudflare
CLOUDFLARE_ACCOUNT_ID=
CLOUDFLARE_API_TOKEN=
```

---

## Cost Summary (Monthly)

| Service | Tier | Cost |
|---------|------|------|
| Cloudflare Pages | Free | $0 |
| Cloudflare Workers | 100k/day | $0 |
| Cloudflare Workers AI | Beta | $0 |
| Cloudflare Queues | 1M ops | $0 |
| Cloudflare R2 | 1GB | $0 |
| Supabase | Free | $0 |
| Adzuna API | 1000/month | $0 |
| Groq API | Free tier | $0 |
| OpenRouter | Free tier | $0 |
| Beam.cloud | $30 credits | ~200 PDF generations |
| Replit Agent | Free daily | Browser automation |
| **TOTAL** | | **$0*** |

*Beam credits may need replenishment for heavy usage

---

## Implementation Roadmap

> **This is a live tracking document.** Check items as you complete them.
> Use `-[ ]` for pending, `-[x]` for completed.

### Quick Reference: Task Counts by Phase

| Phase | Key Deliverables | Tasks | Status |
|-------|-----------------|-------|--------|
| **1: Foundation** | Database, APIs, Resume Upload | 14 | ✅ Complete |
| **2: Onboarding** | Wizard, Dashboard, Job Pages | 33 | ✅ Complete |
| **3: AI** | Workers AI, Groq, Resume Parser, Matcher | 15 | 🔄 In Progress |
| **4: Discovery** | Job APIs, Deduplication, Cron | 15 | ⏳ Pending |
| **5: Automation** | Tracking, Notifications, Cleanup | 12 | ⏳ Pending |
| **6: PDF** | Generation, Templates | 10 | ⏳ Pending |
| **7: Interview** | Questions, STAR Bank | 8 | ⏳ Pending |
| **8: Polish** | Analytics, Errors, Security | 14 | ⏳ Pending |
| **9: Launch** | Testing, Docs, Beta | 9 | ⏳ Pending |
| **TOTAL** | | **130 tasks** | |

---

## Phase 1: Foundation & Database

> **Last Updated:** April 8, 2026
> **Progress:** 12/14 tasks completed (86%)

### 1.1 Database Schema ✅ DONE
- [x] **Create Supabase tables** ✅ (Apr 8, 2026)
  - [x] `user_profiles` table ✅
  - [x] `applications` table ✅
  - [x] `activities` table ✅
  - [x] `ai_cache` table ✅
  - [x] Row Level Security (RLS) policies ✅ (basic)
- [x] **Supabase Storage bucket** ✅
  - [x] `resumes` bucket configured ✅

### 1.2 Basic API Routes ✅ DONE (Batch 2)
- [x] **Environment Variables** ✅
  - [x] `.env.example` with all API keys ✅
  - [x] `src/lib/env.ts` validation module ✅
  - [x] `src/lib/db-test.ts` connection test ✅
- [ ] **Auth endpoints**
  - [ ] `POST /api/auth/signup`
  - [ ] `POST /api/auth/login`
  - [ ] `POST /api/auth/logout`
- [x] **Profile endpoints** ✅
  - [x] `GET /api/profile` ✅
  - [x] `POST /api/profile` ✅
  - [ ] `PUT /api/profile`
  - [ ] `POST /api/profile/preferences`
- [x] **Application endpoints** ✅ (Apr 8, 2026)
  - [x] `GET /api/applications` ✅
  - [x] `POST /api/applications` ✅
  - [x] `PUT /api/applications/[id]` ✅
  - [x] `DELETE /api/applications` ✅
- [x] **Notifications API** ✅ (Apr 8, 2026)
  - [x] `GET /api/notifications` ✅
  - [x] `POST /api/notifications` ✅
  - [x] `PUT /api/notifications/read` ✅
  - [x] `GET /api/notifications/unread-count` ✅
  - [x] `src/lib/activities.ts` helper ✅
- [x] **AI Cache API** ✅ (Apr 8, 2026)
  - [x] `GET /api/ai-cache` ✅
  - [x] `POST /api/ai-cache` ✅
  - [x] `DELETE /api/ai-cache` ✅
  - [x] `src/lib/ai-cache.ts` ✅
- [x] **AI Orchestrator** ✅ (Apr 8, 2026)
  - [x] `src/lib/ai/orchestrator.ts` ✅
  - [x] `src/lib/ai/prompts.ts` ✅

### 1.3 Resume Upload ✅ DONE
- [x] **R2/Supabase Storage integration** ✅
  - [x] `POST /api/resume/upload` ✅
  - [x] File validation (PDF, DOC, DOCX) ✅
  - [x] Size limit (30MB) ✅
  - [x] URL generation ✅
  - [x] Auto-cleanup old files ✅

### 1.2 Basic API Routes 🔄 IN PROGRESS
- [x] **Environment Variables** ✅ (Apr 8, 2026)
  - [x] `.env.example` with all API keys ✅
  - [x] `src/lib/env.ts` validation module ✅
  - [x] `src/lib/db-test.ts` connection test ✅
- [ ] **Auth endpoints**
  - [ ] `POST /api/auth/signup`
  - [ ] `POST /api/auth/login`
  - [ ] `POST /api/auth/logout`
- [ ] **Profile endpoints** ⚠️ PARTIAL
  - [x] `GET /api/profile` ✅ (existing, needs update)
  - [x] `POST /api/profile` ✅ (existing, needs update)
  - [ ] `PUT /api/profile`
  - [ ] `POST /api/profile/preferences`
- [ ] **Application endpoints** ⚠️ PARTIAL
  - [x] `GET /api/applications` ✅ (stub only, needs full implementation)
  - [ ] `POST /api/applications`
  - [ ] `PUT /api/applications/[id]`
  - [ ] `DELETE /api/applications/[id]`

### 1.3 Resume Upload ✅ DONE (existing)
- [x] **R2 integration** ✅ (existing implementation)
  - [x] `POST /api/resume/upload` ✅
  - [x] File validation (PDF, DOC, DOCX) ✅
  - [x] Size limit (5MB) ✅
  - [x] URL generation ✅
- [ ] **UI component** ⚠️ PARTIAL (in main page.tsx)
  - [x] Basic file input ✅
  - [ ] Drag & drop zone (needs improvement)
  - [ ] File preview
  - [ ] Upload progress indicator

---

## Phase 3: AI Integration ✅ COMPLETE

> **Last Updated:** April 8, 2026
> **Progress:** 15/15 tasks completed (100%)

### 3.1 Workers AI Setup ✅ DONE (Apr 8, 2026)
- [x] **Integration code** ✅
  - [x] `src/lib/ai/workers-ai.ts` ✅

### 3.2 Groq Integration ✅ DONE (Apr 8, 2026)
- [x] **Integration code** ✅
  - [x] `src/lib/ai/groq.ts` ✅
  - [x] Rate limiting logic ✅
  - [x] Fallback handling ✅

### 3.3 OpenRouter Integration ✅ DONE (Apr 8, 2026)
- [x] **Integration code** ✅
  - [x] `src/lib/ai/openrouter.ts` ✅
  - [x] Model selection ✅

### 3.4 Resume Parser ✅ DONE (Apr 8, 2026)
- [x] **Text extraction** ✅
  - [x] `src/lib/ai/extract-text.ts` ✅
  - [x] PDF text extraction ✅
  - [x] DOCX text extraction ✅
- [x] **AI parsing** ✅
  - [x] `src/lib/ai/resume-parser.ts` ✅
  - [x] Extract structured JSON ✅
- [x] **UI components** ✅
  - [x] CoverLetterGenerator ✅
  - [x] MatchAnalysis ✅

### 3.5 Job Matcher ✅ DONE (Apr 8, 2026)
- [x] **Matching algorithm** ✅
  - [x] Skills comparison ✅
  - [x] Experience level match ✅
  - [x] Location preference match ✅
  - [x] Company type fit ✅
- [x] **Score calculation** ✅
  - [x] Weighted scoring ✅
  - [x] Threshold filtering ✅
  - [x] Recommendation engine ✅

### 3.6 Cover Letter Generator ✅ DONE (Apr 8, 2026)
- [x] **AI generation** ✅
  - [x] Template-based prompt ✅
  - [x] Company research integration ✅
- [x] **Customization options** ✅
  - [x] Length selector ✅
  - [x] Tone selector ✅

---

## Phase 2: Onboarding & UI ✅ COMPLETE

> **Last Updated:** April 8, 2026
> **Progress:** 33/33 tasks completed (100%)

### 2.1 Onboarding Wizard ✅ DONE
- [x] **Step 1: Roles** ✅ (Apr 8, 2026)
  - [x] Multi-select role chips ✅
  - [x] Custom role input ✅
  - [x] Popular roles suggestions ✅
- [x] **Step 2: Location** ✅ (Apr 8, 2026)
  - [x] City/region selector ✅
  - [x] Remote checkbox ✅
  - [x] Multiple location support ✅
- [x] **Step 3: Company Type** ✅ (Apr 8, 2026)
  - [x] Startup checkbox ✅
  - [x] Product-based checkbox ✅
  - [x] Service-based checkbox ✅
  - [x] Enterprise checkbox ✅
- [x] **Step 4: Sectors** ✅ (Apr 8, 2026)
  - [x] Industry tag multi-select ✅
  - [x] Custom sector input ✅
- [x] **Step 5: Experience** ✅ (Apr 8, 2026)
  - [x] Experience level radio ✅
  - [x] Years of experience input ✅
- [x] **Step 6: Resume Upload** ✅ (Apr 8, 2026)
  - [x] Drag & drop component ✅
  - [x] File type validation ✅
  - [x] Preview before upload ✅
- [x] **Step 7: Hunt Settings** ✅ (Apr 8, 2026)
  - [x] Auto-apply toggle ✅
  - [x] Match score threshold slider ✅
  - [x] Frequency selector ✅
- [x] **Step 8: Launch** ✅ (Apr 8, 2026)
  - [x] Summary view ✅
  - [x] "Start Hunt" button ✅
  - [x] OnboardingWizard main component ✅

### 2.2 Dashboard ✅ DONE (Apr 8, 2026)
- [x] **Sidebar navigation** ✅
  - [x] Dashboard ✅
  - [x] Jobs ✅
  - [x] Applied ✅
  - [x] Shortlist ✅
  - [x] Interview Prep ✅
  - [x] Analytics ✅
  - [x] Settings ✅
- [x] **Stats cards** ✅
  - [x] Total applications ✅
  - [x] Pending review ✅
  - [x] Interviews scheduled ✅
  - [x] Offers received ✅
- [x] **Quick actions** ✅
  - [x] "Add Job" button ✅
  - [x] "Refresh Jobs" button ✅
  - [x] Hunt toggle ✅

### 2.3 Job Listing Page ✅ DONE (Apr 8, 2026)
- [x] **Filters sidebar** ✅
  - [x] Status filter ✅
  - [x] Match score filter ✅
  - [x] Company type filter ✅
  - [x] Location filter ✅
- [x] **Job cards** ✅
  - [x] Company logo ✅
  - [x] Job title & company ✅
  - [x] Match score badge ✅
  - [x] Key skills icons ✅
  - [x] Quick actions ✅
- [x] **Pagination/Load more** ✅

### 2.4 Job Details Page ✅ DONE (Apr 8, 2026)
- [x] **Header section** ✅
  - [x] Company info ✅
  - [x] Job title ✅
  - [x] Location & salary ✅
  - [x] Apply/Shortlist buttons ✅
- [x] **Match analysis panel** ✅
  - [x] Skills match ✅
  - [x] Strengths list ✅
  - [x] Gaps list ✅
- [x] **Actions panel** ✅
  - [x] Generate cover letter ✅
  - [x] Download resume ✅
  - [x] Update status ✅
- [ ] **Step 1: Roles**
  - [ ] Multi-select role chips
  - [ ] Custom role input
  - [ ] Popular roles suggestions
- [ ] **Step 2: Location**
  - [ ] City/region selector
  - [ ] Remote checkbox
  - [ ] Multiple location support
- [ ] **Step 3: Company Type**
  - [ ] Startup checkbox
  - [ ] Product-based checkbox
  - [ ] Service-based checkbox
  - [ ] Enterprise checkbox
- [ ] **Step 4: Sectors**
  - [ ] Industry tag multi-select
  - [ ] Custom sector input
- [ ] **Step 5: Experience**
  - [ ] Experience level radio
  - [ ] Years of experience input
- [ ] **Step 6: Resume Upload**
  - [ ] Drag & drop component
  - [ ] File type validation
  - [ ] Preview before upload
- [ ] **Step 7: Hunt Settings**
  - [ ] Auto-apply toggle
  - [ ] Match score threshold slider
  - [ ] Frequency selector
- [ ] **Step 8: Launch**
  - [ ] Summary view
  - [ ] "Start Hunt" button

### 2.2 Dashboard
- [ ] **Sidebar navigation**
  - [ ] Dashboard
  - [ ] Jobs
  - [ ] Applied
  - [ ] Shortlist
  - [ ] Interview Prep
  - [ ] Analytics
  - [ ] Settings
- [ ] **Stats cards**
  - [ ] Total applications
  - [ ] Pending review
  - [ ] Interviews scheduled
  - [ ] Offers received
- [ ] **Quick actions**
  - [ ] "Add Job" button
  - [ ] "Refresh Jobs" button
  - [ ] Hunt toggle

### 2.3 Job Listing Page
- [ ] **Filters sidebar**
  - [ ] Status filter
  - [ ] Match score filter
  - [ ] Company type filter
  - [ ] Location filter
- [ ] **Job cards**
  - [ ] Company logo
  - [ ] Job title & company
  - [ ] Match score badge
  - [ ] Key skills icons
  - [ ] Quick actions
- [ ] **Pagination/Load more**

### 2.4 Job Details Page
- [ ] **Header section**
  - [ ] Company info
  - [ ] Job title
  - [ ] Location & salary
  - [ ] Apply/Shortlist buttons
- [ ] **Match analysis panel**
  - [ ] Skills match
  - [ ] Strengths list
  - [ ] Gaps list
- [ ] **Actions panel**
  - [ ] Generate cover letter
  - [ ] Download resume
  - [ ] Update status
  - [ ] Add notes

---

## Phase 3: AI Integration

### 3.1 Workers AI Setup
- [ ] **Account setup**
  - [ ] Get Workers AI account ID
  - [ ] Get Workers AI API token
  - [ ] Configure in wrangler.toml
- [ ] **Integration code**
  - [ ] `src/lib/ai/workers-ai.ts`
  - [ ] `src/lib/ai/orchestrator.ts`

### 3.2 Groq Integration
- [ ] **Account setup**
  - [ ] Get Groq API key
  - [ ] Configure in env
- [ ] **Integration code**
  - [ ] `src/lib/ai/groq.ts`
  - [ ] Rate limiting logic
  - [ ] Fallback handling

### 3.3 OpenRouter Integration
- [ ] **Account setup**
  - [ ] Get OpenRouter API key
  - [ ] Configure in env
- [ ] **Integration code**
  - [ ] `src/lib/ai/openrouter.ts`
  - [ ] Model selection

### 3.4 Resume Parser
- [ ] **PDF text extraction**
  - [ ] Use `pdf-parse` on Workers
  - [ ] Handle DOC/DOCX with mammoth
- [ ] **AI parsing**
  - [ ] Send to Workers AI
  - [ ] Extract structured JSON
  - [ ] Store in user profile
- [ ] **UI feedback**
  - [ ] Parsing progress indicator
  - [ ] Extracted data preview
  - [ ] Manual correction form

### 3.5 Job Matcher
- [ ] **Matching algorithm**
  - [ ] Skills comparison
  - [ ] Experience level match
  - [ ] Location preference match
  - [ ] Company type fit
- [ ] **Score calculation**
  - [ ] Weighted scoring
  - [ ] Threshold filtering
  - [ ] Recommendation engine
- [ ] **UI display**
  - [ ] Match percentage badge
  - [ ] Breakdown chart
  - [ ] Strengths/gaps list

### 3.6 Cover Letter Generator
- [ ] **AI generation**
  - [ ] Template-based prompt
  - [ ] Company research integration
  - [ ] ATS optimization
- [ ] **Customization options**
  - [ ] Length selector
  - [ ] Tone selector
  - [ ] Focus areas checkboxes
- [ ] **Storage & delivery**
  - [ ] Save to R2
  - [ ] Download as TXT/PDF
  - [ ] Copy to clipboard

---

## Phase 4: Job Discovery

### 4.1 Job APIs Setup
- [ ] **Adzuna**
  - [ ] Get API keys
  - [ ] Configure rate limits
  - [ ] `src/lib/jobs/adzuna.ts`
- [ ] **Remotive**
  - [ ] API integration
  - [ ] `src/lib/jobs/remotive.ts`
- [ ] **RemoteOK**
  - [ ] API integration
  - [ ] `src/lib/jobs/remoteok.ts`
- [ ] **We Work Remotely**
  - [ ] API integration
  - [ ] `src/lib/jobs/wwr.ts`
- [ ] **Jooble**
  - [ ] API integration
  - [ ] `src/lib/jobs/jooble.ts`

### 4.2 Deduplication
- [ ] **Hash generation**
  - [ ] URL + title + company hash
  - [ ] Store in Supabase
- [ ] **Duplicate handling**
  - [ ] Skip duplicates
  - [ ] Update existing entries

### 4.3 Cron Worker
- [ ] **Search worker**
  - [ ] Hourly trigger
  - [ ] User preference fetching
  - [ ] Multi-source search
  - [ ] Result processing
- [ ] **Match worker**
  - [ ] 6-hour trigger
  - [ ] Score calculation
  - [ ] Cover letter generation

### 4.4 Queue Integration
- [ ] **Cloudflare Queues setup**
  - [ ] Queue configuration
  - [ ] Producer logic
  - [ ] Consumer worker

---

## Phase 5: Automation

### 5.1 Application Tracking
- [ ] **Status workflow**
  - [ ] FOUND → APPLIED → VIEWED → INTERVIEW → OFFER/REJECTED
  - [ ] Status update API
  - [ ] Timeline view
- [ ] **Auto-status detection**
  - [ ] Track email patterns (future)
  - [ ] Portal status check (future)

### 5.2 Notification System
- [ ] **In-app notifications**
  - [ ] Notification bell icon
  - [ ] Notification list
  - [ ] Read/unread state
  - [ ] Mark as read API
- [ ] **Browser push**
  - [ ] Push subscription
  - [ ] Push notification sender
  - [ ] Permission handling
- [ ] **Notification triggers**
  - [ ] New jobs found
  - [ ] Match score ready
  - [ ] Needs review
  - [ ] Application submitted

### 5.3 R2 Cleanup Worker
- [ ] **Cleanup worker**
  - [ ] Daily 3 AM cron
  - [ ] Usage calculation
  - [ ] FIFO deletion
- [ ] **Cleanup priorities**
  - [ ] Delete 30+ day generated files
  - [ ] Delete 7+ day generated files
  - [ ] Keep latest 3 resume versions
- [ ] **Monitoring**
  - [ ] Storage usage dashboard
  - [ ] Cleanup logs

---

## Phase 6: PDF & Resume Generation

### 6.1 PDF Generation Strategy

> Choose one or combine based on quality vs cost needs:

- [ ] **Option A: Browser Print (Free)**
  - [ ] Implement window.print() flow
  - [ ] CSS print styles
  - [ ] User saves PDF themselves
- [ ] **Option B: Beam.cloud ($30 credits)**
  - [ ] Get Beam API key
  - [ ] `src/lib/pdf/beam.ts`
  - [ ] Puppeteer integration
  - [ ] R2 upload
- [ ] **Option C: HTML2PDF API**
  - [ ] Get API key
  - [ ] `src/lib/pdf/html2pdf.ts`
  - [ ] Simple implementation

### 6.2 Resume Templates
- [ ] **ATS-optimized template**
  - [ ] Clean layout
  - [ ] Keyword placement
  - [ ] Contact info header
- [ ] **Multiple variants**
  - [ ] Classic
  - [ ] Modern
  - [ ] Technical
  - [ ] Executive
- [ ] **Customization**
  - [ ] Color scheme selector
  - [ ] Font size options
  - [ ] Section ordering

### 6.3 Cover Letter Templates
- [ ] **Standard template**
  - [ ] Company greeting
  - [ ] Body paragraphs
  - [ ] Closing
- [ ] **Variants**
  - [ ] Formal
  - [ ] Friendly
  - [ ] Technical

---

## Phase 7: Interview Prep

### 7.1 Question Generator
- [ ] **Technical questions**
  - [ ] Based on job description
  - [ ] Based on resume skills
- [ ] **Behavioral questions**
  - [ ] STAR method prompts
  - [ ] Common questions library
- [ ] **Company-specific**
  - [ ] Glassdoor integration (future)
  - [ ] Common interview questions

### 7.2 STAR Story Bank
- [ ] **Story collection**
  - [ ] AI-generated prompts
  - [ ] User input form
  - [ ] Categorization
- [ ] **Story library**
  - [ ] Search stories
  - [ ] Tag stories
  - [ ] Usage suggestions

### 7.3 Mock Interview
- [ ] **Question cards**
  - [ ] Display question
  - [ ] Timer
  - [ ] Skip/Flag
- [ ] **Practice mode**
  - [ ] Record answer (text)
  - [ ] Review & improve

---

## Phase 8: Analytics & Polish

### 8.1 Dashboard Analytics
- [ ] **Application stats**
  - [ ] Applications over time chart
  - [ ] Success rate
  - [ ] Response rate
- [ ] **Match analysis**
  - [ ] Average match score
  - [ ] Skills demand chart
- [ ] **Time metrics**
  - [ ] Average time to response
  - [ ] Interview conversion rate

### 8.2 User Feedback
- [ ] **Match accuracy feedback**
  - [ ] Thumbs up/down on matches
  - [ ] Feedback collection
  - [ ] AI improvement loop
- [ ] **Application outcome tracking**
  - [ ] Did you get interview?
  - [ ] Outcome logging

### 8.3 Error Handling
- [ ] **API error handling**
  - [ ] Retry logic
  - [ ] Fallback providers
  - [ ] Error display UI
- [ ] **AI fallback chain**
  - [ ] Workers AI → Groq → OpenRouter
  - [ ] Timeout handling
  - [ ] Rate limit handling
- [ ] **User-friendly messages**
  - [ ] Error states
  - [ ] Retry buttons
  - [ ] Support contact

### 8.4 Performance
- [ ] **Loading states**
  - [ ] Skeleton loaders
  - [ ] Progress indicators
  - [ ] Optimistic updates
- [ ] **Caching**
  - [ ] AI response cache
  - [ ] Static asset caching
  - [ ] SWR implementation

### 8.5 Security
- [ ] **Input validation**
  - [ ] Zod schemas
  - [ ] File type validation
  - [ ] Size limits
- [ ] **API security**
  - [ ] Rate limiting
  - [ ] CORS configuration
  - [ ] RLS policies

---

## Phase 9: Launch & Iterate

### 9.1 Pre-Launch
- [ ] **Testing**
  - [ ] Unit tests
  - [ ] Integration tests
  - [ ] E2E tests (Playwright)
- [ ] **Documentation**
  - [ ] README
  - [ ] API docs
  - [ ] User guide
- [ ] **Deployment**
  - [ ] Cloudflare Pages setup
  - [ ] Workers deploy
  - [ ] Cron triggers
  - [ ] Queues setup

### 9.2 Beta Launch
- [ ] **Invite users**
  - [ ] Create waitlist
  - [ ] Invite 10-20 beta users
- [ ] **Collect feedback**
  - [ ] Bug reports
  - [ ] Feature requests
  - [ ] Usability feedback

### 9.3 Iterate
- [ ] **Fix issues**
  - [ ] Priority bug fixes
  - [ ] UX improvements
- [ ] **Add features**
  - [ ] Based on user feedback
  - [ ] High-impact low-effort first

---

## Progress Tracker

### Phase Completion

| Phase | Tasks | Completed | Status |
|-------|-------|-----------|--------|
| Phase 1: Foundation | 14 | 0/14 | ⬜ Not Started |
| Phase 2: Onboarding & UI | 33 | 0/33 | ⬜ Not Started |
| Phase 3: AI Integration | 15 | 0/15 | ⬜ Not Started |
| Phase 4: Job Discovery | 15 | 0/15 | ⬜ Not Started |
| Phase 5: Automation | 12 | 0/12 | ⬜ Not Started |
| Phase 6: PDF Generation | 10 | 0/10 | ⬜ Not Started |
| Phase 7: Interview Prep | 8 | 0/8 | ⬜ Not Started |
| Phase 8: Polish | 14 | 0/14 | ⬜ Not Started |
| Phase 9: Launch | 9 | 0/9 | ⬜ Not Started |
| **TOTAL** | **130** | **0/130** | **0%** |

### 10-Week Sprint Plan

```
Week 1:  Phase 1 (Database, APIs, Resume Upload)
Week 2:  Phase 1 cont. + Phase 2 start (Onboarding UI)
Week 3:  Phase 2 + Phase 3 start (AI Setup)
Week 4:  Phase 3 + Phase 4 (Job Discovery)
Week 5:  Phase 4 + Phase 5 (Automation)
Week 6:  Phase 5 + Phase 6 (PDF Generation)
Week 7:  Phase 6 + Phase 7 (Interview Prep)
Week 8:  Phase 7 + Phase 8 (Analytics, Polish)
Week 9:  Phase 8 + Phase 9 (Testing, Docs)
Week 10: Beta Launch!
```

### How to Update Progress

As you complete tasks, update the checkboxes:

```markdown
Before: - [ ] Task name
After:  - [x] Task name (completed)
```

Update the progress tracker table at the end of each session.

---

## File Structure

```
unnati-v2/
├── src/
│   ├── app/
│   │   ├── page.tsx                    # Landing/Dashboard
│   │   ├── onboarding/
│   │   │   └── page.tsx               # Multi-step wizard
│   │   ├── jobs/
│   │   │   ├── page.tsx               # Job listing
│   │   │   └── [id]/page.tsx          # Job details
│   │   ├── applied/
│   │   │   └── page.tsx               # Applied jobs
│   │   ├── settings/
│   │   │   └── page.tsx               # Preferences
│   │   └── api/
│   │       ├── onboarding/
│   │       │   └── complete/route.ts
│   │       ├── jobs/
│   │       │   ├── route.ts           # List jobs
│   │       │   ├── search/route.ts    # Trigger search
│   │       │   └── [id]/
│   │       │       ├── route.ts
│   │       │       ├── match/route.ts
│   │       │       └── cover-letter/route.ts
│   │       ├── resume/
│   │       │   └── upload/route.ts
│   │       ├── notifications/
│   │       │   └── route.ts
│   │       ├── profile/
│   │       │   └── route.ts
│   │       └── hunt/
│   │           └── toggle/route.ts
│   │
│   ├── components/
│   │   ├── ui/                        # Base UI components
│   │   ├── onboarding/               # Wizard steps
│   │   ├── jobs/                      # Job cards, lists
│   │   ├── dashboard/                # Stats, charts
│   │   └── notifications/            # Toast, badge
│   │
│   └── lib/
│       ├── supabase.ts
│       ├── r2.ts
│       ├── ai/
│       │   ├── orchestrator.ts       # Model routing
│       │   ├── workers-ai.ts
│       │   ├── groq.ts
│       │   └── openrouter.ts
│       ├── jobs/
│       │   ├── adzuna.ts
│       │   ├── remotive.ts
│       │   ├── remoteok.ts
│       │   └── dedup.ts
│       └── storage/
│           └── cleanup.ts
│
├── workers/
│   ├── search-cron.ts                # Job discovery
│   ├── match-cron.ts                 # Re-score jobs
│   └── cleanup-cron.ts               # R2 cleanup
│
├── wrangler.toml
├── package.json
└── README.md
```

---

## Success Metrics

| Metric | Target |
|--------|--------|
| Jobs discovered/week | 500+ |
| Match accuracy | >80% (based on user feedback) |
| Cover letter generation time | <5 seconds |
| Storage cleanup overhead | <10 seconds |
| Zero email dependencies | ✅ |
| Zero local dependencies | ✅ |
| Cost per user/month | $0 |

---

## Alternatives to Claude Code / OpenCode

Career-ops was designed for Claude Code. Here's what you can use instead:

### Browser-Based AI Agents (No CLI)

| Agent | What It Does | Free Tier | Best For |
|-------|--------------|-----------|----------|
| **Replit Agent 4** | Builds entire apps from prompts | Free daily credits | Prototyping, full apps |
| **Cursor Agent** | AI coding in VS Code fork | Free tier | Local development |
| **Cline Agent** | CLI agent, self-hosted | Open source | Power users |
| **OpenCode** | This platform | Free | This very conversation |

### For Unnati: How It Maps

| Career-Ops Feature | Alternative in Unnati |
|-------------------|---------------------|
| Claude Code CLI | Workers AI + Groq (no CLI needed) |
| `/career-ops` command | API routes (REST) |
| Playwright portal scanning | Adzuna/Remotive APIs (no browser needed) |
| Go dashboard | React dashboard (browser) |
| Batch processing | Cloudflare Queues (parallel) |
| PDF generation | Beam.cloud (ephemeral workers) |
| Auto-apply | User reviews + API submission |

### Key Insight

Career-ops needs Claude Code because it:
1. Reads files from filesystem
2. Controls browser (Playwright)
3. Runs long AI conversations
4. Executes shell commands

**Unnati replaces all of these with:**
1. Supabase (database) for file storage
2. REST APIs for job discovery
3. Workers AI + Groq for AI
4. Cloudflare Queues for batch processing
5. Beam.cloud for heavy compute

---

## Legal Disclaimer

Unnati V2 is provided "as is" for personal job search automation. Users must:
1. Review AI-generated content before submission
2. Comply with job portal Terms of Service
3. Not use for mass spam or unsolicited applications
4. Keep their resume and data secure

---

*Last Updated: 2026-04-08 | Roadmap v1.0 with 130 tasks*
