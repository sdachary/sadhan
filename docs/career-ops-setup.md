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

## Database Schema

After deploying, run the migration to add Career-Ops fields:

```sql
-- Application table enhancements
ALTER TABLE "Application" ADD COLUMN IF NOT EXISTS "evaluationData" JSONB;
ALTER TABLE "Application" ADD COLUMN IF NOT EXISTS "cvGeneratedAt" TIMESTAMP;
ALTER TABLE "Application" ADD COLUMN IF NOT EXISTS "evaluationAt" TIMESTAMP;

-- New Job table
CREATE TABLE IF NOT EXISTS "Job" (
  "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "userId" UUID NOT NULL REFERENCES "UserProfile"(id) ON DELETE CASCADE,
  "companyName" TEXT NOT NULL,
  "jobTitle" TEXT NOT NULL,
  "jobUrl" TEXT UNIQUE NOT NULL,
  "source" TEXT,
  "status" TEXT DEFAULT 'FOUND',
  "matchScore" INT,
  "location" TEXT,
  "salaryRange" TEXT,
  "description" TEXT,
  "evaluatedAt" TIMESTAMP,
  "createdAt" TIMESTAMP DEFAULT NOW(),
  "updatedAt" TIMESTAMP DEFAULT NOW()
);

-- UserProfile enhancements
ALTER TABLE "UserProfile" ADD COLUMN IF NOT EXISTS "careerOpsConfig" JSONB;
ALTER TABLE "UserProfile" ADD COLUMN IF NOT EXISTS "targetRoles" TEXT[];
ALTER TABLE "UserProfile" ADD COLUMN IF NOT EXISTS "archetypes" JSONB;
```