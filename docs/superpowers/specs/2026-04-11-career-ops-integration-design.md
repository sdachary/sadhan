# Unnati + Career-Ops Integration Design

**Date:** 2026-04-11  
**Status:** Approved  
**Approach:** API-Based Integration

---

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                      Unnati (Next.js)                       │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐  │
│  │   UI Layer  │  │  API Routes │  │  Database (Supabase)│  │
│  │   (Pages)   │──│  (new ones) │──│   (Applications,     │  │
│  └─────────────┘  └──────┬──────┘  │    Profiles, Jobs)   │  │
│                          │          └─────────────────────┘  │
└──────────────────────────┼──────────────────────────────────┘
                           │
                           ▼
              ┌────────────────────────┐
              │    Career-Ops Engine    │
              │   (modes/, config/,     │
              │    templates/)         │
              └────────────────────────┘
```

---

## New API Routes

| Route | Function | Maps to Career-Ops |
|-------|----------|-------------------|
| `POST /api/evaluate` | Evaluate a job posting | `oferta` mode |
| `POST /api/scan` | Run portal scanner | `scan` mode |
| `POST /api/cv/generate` | Generate tailored PDF | `pdf` mode |
| `POST /api/batch` | Process multiple jobs | `batch` mode |

---

## Data Flow

### 1. Job Evaluation
- User pastes job URL or JD text → `/api/evaluate`
- Reads user's profile from DB + career-ops config
- Runs evaluation logic → returns score, gaps, story suggestions
- Saves to `applications` table with status `EVALUATED`

### 2. Portal Scanning
- User triggers scan → `/api/scan`
- Reads `portals.yml` config (stored in DB or file)
- Scrapes job boards → dedupes → saves to `jobs` table
- Returns new jobs found

### 3. CV Generation
- User clicks "Generate CV" → `/api/cv/generate`
- Reads profile from DB + CV template
- Generates HTML → Puppeteer → PDF
- Returns PDF URL (uploaded to storage)

### 4. Batch Processing
- User uploads list of URLs → `/api/batch`
- Processes each through evaluation
- Returns batch results + adds to tracker

---

## Database Changes

Add new fields to existing tables:

```prisma
model Application {
  // ... existing fields
  matchScore      Int?       // from evaluation (0-100)
  evaluationData  Json?      // full evaluation result
  cvGeneratedAt   DateTime?  // when tailored CV was generated
  evaluationAt    DateTime?  // when evaluated
}
```

New table for scanned jobs:

```prisma
model Job {
  id            String    @id @default(uuid())
  userId        String
  companyName   String
  jobTitle      String
  jobUrl        String    @unique
  source        String    // which portal
  status        String    @default("FOUND")
  matchScore    Int?
  evaluatedAt   DateTime?
  createdAt     DateTime  @default(now())

  @@index([userId])
  @@index([status])
}
```

---

## UI Pages

| Page | Function |
|------|----------|
| `/dashboard` | Main hub — quick actions (evaluate, scan, generate CV) |
| `/jobs` | AI-found jobs (existing) |
| `/applications` | Your applications (existing) |
| `/evaluate/[id]` | Detailed evaluation view of a specific job |
| `/cv` | CV generator — select template, preview, download |

---

## Auth & Multi-Tenancy

- Use existing Supabase auth
- Each user has own profile (from `UserProfile` table)
- Career-Ops config per-user stored in DB (profile.yml → DB columns)
- Jobs and applications scoped to `userId`

---

## Error Handling

- If Career-Ops script fails → return clear error, log to DB
- Timeout for scans (5 min max)
- Queue long-running operations (batch) via background job

---

## Security

- All endpoints require auth
- Validate job URLs before scraping
- Rate limit scan endpoints
- Don't expose API keys in client

---

## Implementation Phases

### Phase 1: Core Integration
- Create new API routes
- Connect Career-Ops modes to APIs
- Update database schema

### Phase 2: UI Updates
- Dashboard with new actions
- Evaluation detail page
- CV generator page

### Phase 3: Polish
- Error handling
- Loading states
- Rate limiting