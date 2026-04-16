# Unnati Rebrand Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Simplify unnati by removing confusing military terminology, eliminating manual URL pasting, and implementing a guided flow where unnati searches portals automatically based on user preferences.

**Architecture:** Next.js 15 with Cloudflare Pages, Supabase for database, AI-powered job aggregation and document customization, portal credential vault for auto-apply.

**Tech Stack:** Next.js 15 (App Router), React, Tailwind CSS v4, Supabase (PostgreSQL with RLS), OpenRouter API for AI, AES-256-GCM for credential encryption.

---

## File Structure

```
unnati/
├── src/
│   ├── app/
│   │   ├── page.tsx                    # MODIFY - Replace military theme
│   │   ├── onboarding/
│   │   │   └── page.tsx               # CREATE - 5-step wizard
│   │   ├── jobs/
│   │   │   ├── page.tsx               # MODIFY - Clean job feed
│   │   │   └── [id]/page.tsx         # MODIFY - Job details + apply
│   │   ├── applications/
│   │   │   └── page.tsx               # MODIFY - Clean app tracker
│   │   └── api/
│   │       ├── portal/
│   │       │   ├── connect/route.ts   # CREATE - Add portal credentials
│   │       │   └── disconnect/route.ts # CREATE - Remove credentials
│   │       ├── jobs/
│   │       │   ├── refresh/route.ts    # CREATE - Trigger job search
│   │       │   ├── [id]/
│   │       │   │   └── apply/route.ts # CREATE - Submit application
│   │       │   └── listings/route.ts  # CREATE - Get job listings
│   │       ├── documents/
│   │       │   └── generate/route.ts  # CREATE - Generate tailored docs
│   │       └── approvals/
│   │           └── route.ts            # CREATE - Approval queue
│   ├── components/
│   │   ├── onboarding/
│   │   │   ├── OnboardingWizard.tsx   # MODIFY - 5 steps
│   │   │   ├── Step1Roles.tsx         # KEEP - Refine
│   │   │   ├── Step2Location.tsx     # KEEP - Refine
│   │   │   ├── Step3CompanyType.tsx   # REMOVE
│   │   │   ├── Step4Sectors.tsx      # REMOVE
│   │   │   ├── Step5Experience.tsx    # MODIFY - Add resume upload
│   │   │   ├── Step6Resume.tsx        # KEEP - Refine
│   │   │   ├── Step7HuntSettings.tsx  # MODIFY - Portal credentials
│   │   │   └── Step8Launch.tsx       # KEEP - Refine
│   │   ├── dashboard/
│   │   │   ├── DashboardLayout.tsx    # MODIFY - Clean layout
│   │   │   ├── StatsCards.tsx        # MODIFY - Simple stats
│   │   │   └── QuickActions.tsx      # MODIFY - Clean actions
│   │   ├── jobs/
│   │   │   ├── JobCardSimple.tsx     # CREATE - Clean job card
│   │   │   ├── JobFilters.tsx        # MODIFY - Simplify
│   │   │   └── JobDetails.tsx        # MODIFY - Add apply modal
│   │   ├── applications/
│   │   │   ├── ApplicationCard.tsx    # CREATE - Clean app card
│   │   │   └── ApplyModal.tsx        # CREATE - Review & approve
│   │   ├── documents/
│   │   │   ├── DocumentPreview.tsx    # CREATE - Resume/cover preview
│   │   │   └── CoverLetterGenerator.tsx # MODIFY - Simplify
│   │   └── portal/
│   │       └── PortalConnector.tsx   # CREATE - Credential manager
│   └── lib/
│       ├── jobs/
│       │   ├── aggregator.ts         # CREATE - Multi-portal search
│       │   ├── processors.ts         # MODIFY - Update job format
│       │   └── scraper.ts            # CREATE - Portal scraper
│       ├── ai/
│       │   ├── tailor-resume.ts      # CREATE - Resume customization
│       │   └── generate-cover.ts     # CREATE - Cover letter gen
│       └── security/
│           └── credential-vault.ts   # CREATE - AES encryption
├── schema.sql                        # MODIFY - Add new tables
└── docs/superpowers/
    └── specs/2026-04-16-unnati-rebrand-design.md
```

---

## Task 1: Database Schema Updates

**Files:**
- Modify: `unnati/schema.sql`

- [ ] **Step 1: Add portal_credentials table**

Add after rate_limits table:

```sql
-- Portal credentials (AES-256-GCM encrypted)
CREATE TABLE unnati.portal_credentials (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES unnati.user_profiles(id) ON DELETE CASCADE NOT NULL,
    portal TEXT NOT NULL,  -- 'linkedin', 'indeed', 'naukri', 'glassdoor', 'foundit'
    email TEXT NOT NULL,
    password_encrypted TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id, portal)
);
```

- [ ] **Step 2: Add job_listings table**

```sql
-- Unified job listings (deduplicated)
CREATE TABLE unnati.job_listings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    portal TEXT NOT NULL,
    portal_job_id TEXT NOT NULL,
    title TEXT NOT NULL,
    company TEXT NOT NULL,
    location TEXT,
    description TEXT,
    url TEXT NOT NULL,
    salary_min INT,
    salary_max INT,
    job_type TEXT,  -- 'full-time', 'part-time', 'contract', 'internship'
    experience_level TEXT,
    skills TEXT[],
    posted_at TIMESTAMPTZ,
    fetched_at TIMESTAMPTZ DEFAULT NOW(),
    match_score INT,
    user_id UUID REFERENCES unnati.user_profiles(id) ON DELETE CASCADE,
    UNIQUE(portal, portal_job_id)
);
```

- [ ] **Step 3: Add application_documents table**

```sql
-- Customized application documents
CREATE TABLE unnati.application_documents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    application_id UUID REFERENCES unnati.applications(id) ON DELETE CASCADE,
    resume_url TEXT,
    cover_letter TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);
```

- [ ] **Step 4: Add approval_queue table**

```sql
-- Approval queue for auto-apply
CREATE TABLE unnati.approval_queue (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES unnati.user_profiles(id) ON DELETE CASCADE NOT NULL,
    job_id UUID REFERENCES unnati.job_listings(id) ON DELETE CASCADE NOT NULL,
    status TEXT DEFAULT 'pending',  -- 'pending', 'approved', 'rejected'
    created_at TIMESTAMPTZ DEFAULT NOW(),
    resolved_at TIMESTAMPTZ,
    UNIQUE(user_id, job_id)
);
```

- [ ] **Step 5: Update user_profiles with new columns**

```sql
-- Add new columns to user_profiles
ALTER TABLE unnati.user_profiles ADD COLUMN IF NOT EXISTS preferred_roles TEXT[];
ALTER TABLE unnati.user_profiles ADD COLUMN IF NOT EXISTS preferred_location TEXT;
ALTER TABLE unnati.user_profiles ADD COLUMN IF NOT EXISTS connected_portals TEXT[];
ALTER TABLE unnati.user_profiles ADD COLUMN IF NOT EXISTS auto_apply_enabled BOOLEAN DEFAULT false;
ALTER TABLE unnati.user_profiles ADD COLUMN IF NOT EXISTS search_frequency TEXT DEFAULT 'daily';
```

- [ ] **Step 6: Update applications table**

```sql
-- Add columns to applications
ALTER TABLE unnati.applications ADD COLUMN IF NOT EXISTS job_id UUID REFERENCES unnati.job_listings(id);
ALTER TABLE unnati.applications ADD COLUMN IF NOT EXISTS documents JSONB;
ALTER TABLE unnati.applications ADD COLUMN IF NOT EXISTS source_portal TEXT;
```

- [ ] **Step 7: Add RLS policies for new tables**

```sql
-- Enable RLS
ALTER TABLE unnati.portal_credentials ENABLE ROW LEVEL SECURITY;
ALTER TABLE unnati.job_listings ENABLE ROW LEVEL SECURITY;
ALTER TABLE unnati.application_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE unnati.approval_queue ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY "portal_credentials_all" ON unnati.portal_credentials FOR ALL USING (true);
CREATE POLICY "job_listings_all" ON unnati.job_listings FOR ALL USING (true);
CREATE POLICY "application_documents_all" ON unnati.application_documents FOR ALL USING (true);
CREATE POLICY "approval_queue_all" ON unnati.approval_queue FOR ALL USING (true);
```

- [ ] **Step 8: Add indexes**

```sql
CREATE INDEX IF NOT EXISTS idx_job_listings_user_id ON unnati.job_listings(user_id);
CREATE INDEX IF NOT EXISTS idx_job_listings_match_score ON unnati.job_listings(match_score);
CREATE INDEX IF NOT EXISTS idx_approval_queue_user_id ON unnati.approval_queue(user_id);
CREATE INDEX IF NOT EXISTS idx_approval_queue_status ON unnati.approval_queue(status);
CREATE INDEX IF NOT EXISTS idx_applications_job_id ON unnati.applications(job_id);
```

- [ ] **Step 9: Run schema in Supabase**

Copy updated schema.sql content to Supabase SQL Editor and execute.

- [ ] **Step 10: Commit schema changes**

```bash
cd /home/deepak/Work/unnati
git add schema.sql
git commit -m "feat(db): add portal credentials, job listings, approval queue tables"
```

---

## Task 2: Frontend - Onboarding Redesign (5 Steps)

**Files:**
- Create: `unnati/src/app/onboarding/page.tsx`
- Modify: `unnati/src/components/onboarding/OnboardingWizard.tsx`
- Modify: `unnati/src/components/onboarding/Step1Roles.tsx`
- Modify: `unnati/src/components/onboarding/Step2Location.tsx`
- Create: `unnati/src/components/onboarding/Step3Experience.tsx`
- Modify: `unnati/src/components/onboarding/Step6Resume.tsx`
- Create: `unnati/src/components/onboarding/Step4Portals.tsx`
- Modify: `unnati/src/components/onboarding/Step8Launch.tsx`
- Remove: `unnati/src/components/onboarding/Step3CompanyType.tsx`
- Remove: `unnati/src/components/onboarding/Step4Sectors.tsx`
- Remove: `unnati/src/components/onboarding/Step7HuntSettings.tsx`

- [ ] **Step 1: Create new OnboardingWizard with 5 steps**

```typescript
// unnati/src/components/onboarding/OnboardingWizard.tsx
"use client";

import { useState, useCallback } from "react";
import { ChevronLeft, ChevronRight, Check } from "lucide-react";
import Step1Roles from "./Step1Roles";
import Step2Location from "./Step2Location";
import Step3Experience from "./Step3Experience";
import Step4Portals from "./Step4Portals";
import Step8Launch from "./Step8Launch";

interface OnboardingData {
  roles: string[];
  locations: string[];
  remoteOnly: boolean;
  experience: string;
  resume: any;
  resumeUrl: string;
  portals: { portal: string; email: string; password: string }[];
  autoApply: boolean;
}

const STEPS = [
  { id: 1, title: "Job Roles", required: true },
  { id: 2, title: "Location", required: true },
  { id: 3, title: "Experience", required: true },
  { id: 4, title: "Job Portals", required: true },
  { id: 5, title: "Launch", required: true },
];

export default function OnboardingWizard({ onComplete }: { onComplete: () => void }) {
  const [currentStep, setCurrentStep] = useState(1);
  const [data, setData] = useState<OnboardingData>({
    roles: [],
    locations: [],
    remoteOnly: false,
    experience: "",
    resume: null,
    resumeUrl: "",
    portals: [],
    autoApply: false,
  });

  const updateData = useCallback((update: Partial<OnboardingData>) => {
    setData((prev) => ({ ...prev, ...update }));
  }, []);

  const canProceed = () => {
    switch (currentStep) {
      case 1: return data.roles.length > 0;
      case 2: return data.locations.length > 0;
      case 3: return !!data.experience;
      case 4: return data.portals.length > 0;
      case 5: return true;
      default: return false;
    }
  };

  const renderStep = () => {
    const props = { data, onUpdate: updateData, onNext: handleNext, onBack: handleBack };
    switch (currentStep) {
      case 1: return <Step1Roles {...props} />;
      case 2: return <Step2Location {...props} />;
      case 3: return <Step3Experience {...props} />;
      case 4: return <Step4Portals {...props} />;
      case 5: return <Step8Launch {...props} onComplete={handleComplete} />;
      default: return null;
    }
  };

  const handleNext = () => setCurrentStep((prev) => Math.min(prev + 1, STEPS.length));
  const handleBack = () => setCurrentStep((prev) => Math.max(prev - 1, 1));
  const handleComplete = () => {
    // Save preferences to API
    fetch("/api/profile/preferences", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }).then(() => onComplete());
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 py-8 px-4">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold text-center mb-2">Welcome to Unnati</h1>
        <p className="text-center text-gray-600 mb-8">Let's set up your job search</p>

        {/* Step Indicator */}
        <div className="flex items-center justify-center mb-8">
          {STEPS.map((step, index) => (
            <div key={step.id} className="flex items-center">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold ${
                currentStep > step.id ? "bg-green-500 text-white" :
                currentStep === step.id ? "bg-blue-600 text-white" :
                "bg-gray-200 text-gray-500"
              }`}>
                {currentStep > step.id ? <Check className="w-5 h-5" /> : step.id}
              </div>
              {index < STEPS.length - 1 && (
                <div className={`w-12 h-1 mx-2 ${currentStep > step.id ? "bg-green-500" : "bg-gray-200"}`} />
              )}
            </div>
          ))}
        </div>

        {/* Step Content */}
        <div className="bg-white rounded-2xl shadow-lg p-8">
          {renderStep()}
        </div>

        {/* Navigation */}
        <div className="flex justify-between mt-6">
          <button onClick={handleBack} disabled={currentStep === 1}
            className="px-6 py-3 text-gray-600 disabled:opacity-50">
            Back
          </button>
          {currentStep < STEPS.length && (
            <button onClick={handleNext} disabled={!canProceed()}
              className="px-8 py-3 bg-blue-600 text-white rounded-lg disabled:opacity-50">
              Continue
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Create Step3Experience with resume upload**

```typescript
// unnati/src/components/onboarding/Step3Experience.tsx
"use client";

import { useState } from "react";
import { Upload, FileText } from "lucide-react";

interface StepProps {
  data: any;
  onUpdate: (data: any) => void;
  onNext: () => void;
  onBack: () => void;
}

const experienceLevels = [
  { value: "fresher", label: "Fresher (0-1 years)" },
  { value: "junior", label: "Junior (1-3 years)" },
  { value: "mid", label: "Mid-Level (3-5 years)" },
  { value: "senior", label: "Senior (5-10 years)" },
  { value: "lead", label: "Lead/Manager (10+ years)" },
];

export default function Step3Experience({ data, onUpdate, onBack }: StepProps) {
  const [uploading, setUploading] = useState(false);

  const handleResumeUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    setUploading(true);
    const formData = new FormData();
    formData.append("file", file);
    
    try {
      const res = await fetch("/api/resume/upload", { method: "POST", body: formData });
      const result = await res.json();
      onUpdate({ resume: file, resumeUrl: result.url });
    } catch (err) {
      console.error("Upload failed:", err);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div>
      <h2 className="text-2xl font-bold mb-2">Your Experience</h2>
      <p className="text-gray-600 mb-6">Tell us about your experience level</p>

      <div className="space-y-4 mb-8">
        {experienceLevels.map((level) => (
          <button key={level.value} onClick={() => onUpdate({ experience: level.value })}
            className={`w-full p-4 rounded-xl border-2 text-left transition ${
              data.experience === level.value ? "border-blue-500 bg-blue-50" : "border-gray-200 hover:border-gray-300"
            }`}>
            <span className="font-medium">{level.label}</span>
          </button>
        ))}
      </div>

      <h3 className="text-lg font-semibold mb-4">Upload Your Resume</h3>
      <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center">
        <input type="file" accept=".pdf,.doc,.docx" onChange={handleResumeUpload} className="hidden" id="resume-upload" />
        <label htmlFor="resume-upload" className="cursor-pointer">
          {data.resumeUrl ? (
            <div className="flex items-center justify-center gap-2 text-green-600">
              <FileText className="w-6 h-6" />
              <span>{data.resume.name}</span>
            </div>
          ) : (
            <>
              <Upload className="w-8 h-8 mx-auto text-gray-400 mb-2" />
              <p className="text-gray-600">Click to upload or drag and drop</p>
              <p className="text-sm text-gray-400">PDF, DOC, or DOCX (max 5MB)</p>
            </>
          )}
        </label>
      </div>

      <div className="flex justify-between mt-8">
        <button onClick={onBack} className="px-6 py-3 text-gray-600">Back</button>
      </div>
    </div>
  );
}
```

- [ ] **Step 3: Create Step4Portals for credential collection**

```typescript
// unnati/src/components/onboarding/Step4Portals.tsx
"use client";

import { useState } from "react";
import { Plus, Trash2, Check } from "lucide-react";

interface StepProps {
  data: any;
  onUpdate: (data: any) => void;
  onNext: () => void;
  onBack: () => void;
}

const availablePortals = [
  { id: "linkedin", name: "LinkedIn", icon: "💼" },
  { id: "indeed", name: "Indeed", icon: "🔍" },
  { id: "naukri", name: "Naukri", icon: "🇮🇳" },
  { id: "glassdoor", name: "Glassdoor", icon: "🏢" },
  { id: "foundit", name: "Foundit (Monster)", icon: "🦄" },
];

export default function Step4Portals({ data, onUpdate, onBack }: StepProps) {
  const [selectedPortals, setSelectedPortals] = useState<string[]>(
    data.portals.map((p: any) => p.portal)
  );
  const [credentials, setCredentials] = useState<{ portal: string; email: string; password: string }[]>(
    data.portals
  );

  const togglePortal = (portalId: string) => {
    if (selectedPortals.includes(portalId)) {
      setSelectedPortals(selectedPortals.filter((p) => p !== portalId));
      setCredentials(credentials.filter((c) => c.portal !== portalId));
    } else {
      setSelectedPortals([...selectedPortals, portalId]);
      setCredentials([...credentials, { portal: portalId, email: "", password: "" }]);
    }
    onUpdate({ portals: credentials });
  };

  const updateCredential = (portal: string, field: "email" | "password", value: string) => {
    const updated = credentials.map((c) => c.portal === portal ? { ...c, [field]: value } : c);
    setCredentials(updated);
    onUpdate({ portals: updated });
  };

  return (
    <div>
      <h2 className="text-2xl font-bold mb-2">Connect Job Portals</h2>
      <p className="text-gray-600 mb-6">Select the portals where you want unnati to search and apply</p>

      <div className="space-y-3 mb-8">
        {availablePortals.map((portal) => (
          <div key={portal.id} className="border rounded-xl p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-3">
                <span className="text-2xl">{portal.icon}</span>
                <span className="font-medium">{portal.name}</span>
              </div>
              <button onClick={() => togglePortal(portal.id)}
                className={`px-4 py-2 rounded-lg text-sm font-medium ${
                  selectedPortals.includes(portal.id)
                    ? "bg-green-100 text-green-700"
                    : "bg-gray-100 text-gray-700"
                }`}>
                {selectedPortals.includes(portal.id) ? "Connected" : "Connect"}
              </button>
            </div>

            {selectedPortals.includes(portal.id) && (
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="email"
                  placeholder="Email"
                  value={credentials.find((c) => c.portal === portal.id)?.email || ""}
                  onChange={(e) => updateCredential(portal.id, "email", e.target.value)}
                  className="p-3 border rounded-lg"
                />
                <input
                  type="password"
                  placeholder="Password"
                  value={credentials.find((c) => c.portal === portal.id)?.password || ""}
                  onChange={(e) => updateCredential(portal.id, "password", e.target.value)}
                  className="p-3 border rounded-lg"
                />
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="bg-blue-50 rounded-xl p-4 text-sm text-blue-800">
        <p><strong>🔒 Secure:</strong> Your credentials are encrypted and stored securely. We never share them with third parties.</p>
      </div>

      <div className="flex justify-between mt-8">
        <button onClick={onBack} className="px-6 py-3 text-gray-600">Back</button>
      </div>
    </div>
  );
}
```

- [ ] **Step 4: Refine Step1Roles (keep minimal changes)**

Update to have simpler UI with job role chips. Use existing code structure but make it cleaner.

- [ ] **Step 5: Refine Step2Location (keep minimal changes)**

Update to have cleaner location input with remote/hybrid/onsite toggle.

- [ ] **Step 6: Refine Step8Launch**

Update summary to show 4 steps only and enable auto-apply toggle.

- [ ] **Step 7: Create onboarding page wrapper**

```typescript
// unnati/src/app/onboarding/page.tsx
"use client";

import { useState } from "react";
import OnboardingWizard from "@/components/onboarding/OnboardingWizard";

export default function OnboardingPage() {
  const [completed, setCompleted] = useState(false);

  if (completed) {
    // Redirect to dashboard
    window.location.href = "/";
    return null;
  }

  return <OnboardingWizard onComplete={() => setCompleted(true)} />;
}
```

- [ ] **Step 8: Remove old step files**

Delete: Step3CompanyType.tsx, Step4Sectors.tsx, Step7HuntSettings.tsx

- [ ] **Step 9: Commit onboarding changes**

```bash
cd /home/deepak/Work/unnati
git add src/components/onboarding/ src/app/onboarding/
git commit -m "feat(onboarding): redesign to 5-step wizard with portal credentials"
```

---

## Task 3: Frontend - Dashboard Redesign

**Files:**
- Modify: `unnati/src/app/page.tsx`
- Modify: `unnati/src/components/dashboard/StatsCards.tsx`
- Modify: `unnati/src/components/dashboard/QuickActions.tsx`
- Modify: `unnati/src/components/layout/DashboardLayout.tsx`
- Modify: `unnati/src/components/layout/Sidebar.tsx`
- Create: `unnati/src/components/dashboard/RecommendedJobs.tsx`
- Create: `unnati/src/components/dashboard/PendingApprovals.tsx`

- [ ] **Step 1: Rewrite main page with clean dashboard**

```typescript
// unnati/src/app/page.tsx
"use client";

import { useState, useEffect } from "react";
import { Briefcase, Send, Clock, CheckCircle, XCircle, ArrowRight, Sparkles } from "lucide-react";
import RecommendedJobs from "@/components/dashboard/RecommendedJobs";
import PendingApprovals from "@/components/dashboard/PendingApprovals";
import StatsCards from "@/components/dashboard/StatsCards";

interface Stats {
  totalApplications: number;
  pendingApproval: number;
  interviews: number;
  responses: number;
}

export default function Home() {
  const [stats, setStats] = useState<Stats>({ totalApplications: 0, pendingApproval: 0, interviews: 0, responses: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/applications?limit=1000")
      .then((res) => res.json())
      .then((data) => {
        const apps = data.data || [];
        setStats({
          totalApplications: apps.length,
          pendingApproval: apps.filter((a: any) => a.status === "PENDING_APPROVAL").length,
          interviews: apps.filter((a: any) => a.status === "INTERVIEW").length,
          responses: apps.filter((a: any) => a.status !== "REJECTED").length,
        });
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-6xl mx-auto px-6 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Welcome to Unnati</h1>
        <p className="text-gray-600">Your AI-powered job search assistant</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4 mb-8">
        <StatsCards title="Applications" value={stats.totalApplications} icon={Send} color="blue" />
        <StatsCards title="Pending Review" value={stats.pendingApproval} icon={Clock} color="yellow" />
        <StatsCards title="Interviews" value={stats.interviews} icon={Briefcase} color="green" />
        <StatsCards title="Responses" value={stats.responses} icon={CheckCircle} color="purple" />
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-2 gap-8">
        {/* Recommended Jobs */}
        <div className="bg-white rounded-2xl shadow-sm p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold">Recommended Jobs</h2>
            <a href="/jobs" className="text-blue-600 text-sm flex items-center gap-1">
              View all <ArrowRight className="w-4 h-4" />
            </a>
          </div>
          <RecommendedJobs />
        </div>

        {/* Pending Approvals */}
        <div className="bg-white rounded-2xl shadow-sm p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold">Pending Approvals</h2>
            <span className="text-sm text-gray-500">{stats.pendingApproval} waiting</span>
          </div>
          <PendingApprovals />
        </div>
      </div>

      {/* Quick Actions */}
      <div className="mt-8 bg-gradient-to-r from-blue-50 to-purple-50 rounded-2xl p-6">
        <div className="flex items-center gap-3 mb-4">
          <Sparkles className="w-5 h-5 text-blue-600" />
          <h2 className="text-lg font-semibold">Need to find new jobs?</h2>
        </div>
        <p className="text-gray-600 mb-4">
          Unnati automatically searches for jobs based on your preferences. You can also trigger a manual search.
        </p>
        <button
          onClick={async () => {
            await fetch("/api/jobs/refresh", { method: "POST" });
            alert("Search triggered! New jobs will appear shortly.");
          }}
          className="px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700"
        >
          Search for New Jobs
        </button>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Rewrite StatsCards with clean design**

```typescript
// unnati/src/components/dashboard/StatsCards.tsx
import { LucideIcon } from "lucide-react";

interface StatsCardsProps {
  title: string;
  value: number;
  icon: LucideIcon;
  color: "blue" | "green" | "yellow" | "purple";
}

const colorMap = {
  blue: "bg-blue-50 text-blue-600",
  green: "bg-green-50 text-green-600",
  yellow: "bg-yellow-50 text-yellow-600",
  purple: "bg-purple-50 text-purple-600",
};

export default function StatsCards({ title, value, icon: Icon, color }: StatsCardsProps) {
  return (
    <div className="bg-white rounded-xl shadow-sm p-6">
      <div className={`w-12 h-12 rounded-xl ${colorMap[color]} flex items-center justify-center mb-4`}>
        <Icon className="w-6 h-6" />
      </div>
      <div className="text-3xl font-bold mb-1">{value}</div>
      <div className="text-gray-500 text-sm">{title}</div>
    </div>
  );
}
```

- [ ] **Step 3: Create RecommendedJobs component**

```typescript
// unnati/src/components/dashboard/RecommendedJobs.tsx
"use client";

import { useState, useEffect } from "react";
import { MapPin, Building } from "lucide-react";
import Link from "next/link";

interface Job {
  id: string;
  title: string;
  company: string;
  location: string;
  match_score: number;
}

export default function RecommendedJobs() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/jobs/listings?limit=5&sort=match_score")
      .then((res) => res.json())
      .then((data) => setJobs(data.jobs || []))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="text-center py-8 text-gray-400">Loading...</div>;

  if (jobs.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-500">No recommendations yet</p>
        <p className="text-sm text-gray-400">Complete onboarding to get personalized job suggestions</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {jobs.map((job) => (
        <Link key={job.id} href={`/jobs/${job.id}`} className="block p-4 rounded-xl border hover:border-blue-300 hover:bg-blue-50 transition">
          <div className="flex justify-between items-start mb-2">
            <h3 className="font-medium">{job.title}</h3>
            <span className="text-sm font-semibold text-green-600">{job.match_score}% match</span>
          </div>
          <div className="flex items-center gap-4 text-sm text-gray-500">
            <span className="flex items-center gap-1"><Building className="w-4 h-4" /> {job.company}</span>
            <span className="flex items-center gap-1"><MapPin className="w-4 h-4" /> {job.location}</span>
          </div>
        </Link>
      ))}
    </div>
  );
}
```

- [ ] **Step 4: Create PendingApprovals component**

```typescript
// unnati/src/components/dashboard/PendingApprovals.tsx
"use client";

import { useState, useEffect } from "react";
import { Check, X, Clock } from "lucide-react";

interface PendingJob {
  id: string;
  job_id: string;
  job: {
    title: string;
    company: string;
  };
}

export default function PendingApprovals() {
  const [pending, setPending] = useState<PendingJob[]>([]);

  useEffect(() => {
    fetch("/api/approvals?status=pending")
      .then((res) => res.json())
      .then((data) => setPending(data.data || []));
  }, []);

  const handleApprove = async (id: string) => {
    await fetch(`/api/approvals/${id}`, { method: "POST", body: JSON.stringify({ status: "approved" }) });
    setPending(pending.filter((p) => p.id !== id));
  };

  const handleReject = async (id: string) => {
    await fetch(`/api/approvals/${id}`, { method: "POST", body: JSON.stringify({ status: "rejected" }) });
    setPending(pending.filter((p) => p.id !== id));
  };

  if (pending.length === 0) {
    return (
      <div className="text-center py-8">
        <Clock className="w-8 h-8 mx-auto text-gray-300 mb-2" />
        <p className="text-gray-500">No pending approvals</p>
        <p className="text-sm text-gray-400">New job matches will appear here for your review</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {pending.map((item) => (
        <div key={item.id} className="p-4 rounded-xl border">
          <div className="flex justify-between items-start mb-3">
            <div>
              <h3 className="font-medium">{item.job?.title || "Job"}</h3>
              <p className="text-sm text-gray-500">{item.job?.company || "Company"}</p>
            </div>
          </div>
          <div className="flex gap-2">
            <button onClick={() => handleApprove(item.id)}
              className="flex-1 py-2 bg-green-500 text-white rounded-lg text-sm font-medium hover:bg-green-600 flex items-center justify-center gap-2">
              <Check className="w-4 h-4" /> Apply Now
            </button>
            <button onClick={() => handleReject(item.id)}
              className="px-4 py-2 border rounded-lg text-sm hover:bg-gray-50">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
```

- [ ] **Step 5: Update Sidebar with clean navigation**

Update sidebar to show: Dashboard, Jobs, Applications, Settings (no military terms).

- [ ] **Step 6: Commit dashboard changes**

```bash
cd /home/deepak/Work/unnati
git add src/app/page.tsx src/components/dashboard/ src/components/layout/
git commit -m "feat(dashboard): clean dashboard with stats and job recommendations"
```

---

## Task 4: Frontend - Job Feed & Details Redesign

**Files:**
- Modify: `unnati/src/app/jobs/page.tsx`
- Modify: `unnati/src/app/jobs/[id]/page.tsx`
- Create: `unnati/src/components/jobs/JobCardSimple.tsx`
- Modify: `unnati/src/components/jobs/JobFilters.tsx`
- Create: `unnati/src/components/applications/ApplyModal.tsx`
- Create: `unnati/src/components/documents/DocumentPreview.tsx`

- [ ] **Step 1: Rewrite jobs page with clean UI**

```typescript
// unnati/src/app/jobs/page.tsx
"use client";

import { useState, useEffect } from "react";
import { Search, Filter, MapPin, Building, Briefcase } from "lucide-react";
import JobCardSimple from "@/components/jobs/JobCardSimple";
import JobFilters from "@/components/jobs/JobFilters";

export default function JobsPage() {
  const [jobs, setJobs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [filters, setFilters] = useState({ location: [], matchScore: 0 });

  useEffect(() => {
    fetch("/api/jobs/listings?limit=50")
      .then((res) => res.json())
      .then((data) => setJobs(data.jobs || []))
      .finally(() => setLoading(false));
  }, []);

  const filteredJobs = jobs.filter((job) => {
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      if (!job.title?.toLowerCase().includes(q) && !job.company?.toLowerCase().includes(q)) {
        return false;
      }
    }
    if (filters.matchScore > 0 && (job.match_score || 0) < filters.matchScore) {
      return false;
    }
    return true;
  });

  return (
    <div className="max-w-6xl mx-auto px-6 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Find Jobs</h1>
        <p className="text-gray-600">Browse jobs matched to your profile</p>
      </div>

      {/* Search Bar */}
      <div className="flex gap-4 mb-6">
        <div className="flex-1 relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="text"
            placeholder="Search by job title or company..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-12 pr-4 py-4 border rounded-xl"
          />
        </div>
      </div>

      {/* Filters */}
      <div className="mb-6">
        <JobFilters onFilterChange={setFilters} />
      </div>

      {/* Results Count */}
      <div className="mb-4 text-gray-500">
        Showing {filteredJobs.length} jobs
      </div>

      {/* Job List */}
      {loading ? (
        <div className="text-center py-12 text-gray-400">Loading jobs...</div>
      ) : filteredJobs.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-2xl">
          <Briefcase className="w-12 h-12 mx-auto text-gray-300 mb-4" />
          <h3 className="text-lg font-semibold mb-2">No jobs found</h3>
          <p className="text-gray-500">Try adjusting your search or filters</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredJobs.map((job) => (
            <JobCardSimple key={job.id} job={job} />
          ))}
        </div>
      )}
    </div>
  );
}
```

- [ ] **Step 2: Create JobCardSimple component**

```typescript
// unnati/src/components/jobs/JobCardSimple.tsx
"use client";

import Link from "next/link";
import { MapPin, Building, Clock, ArrowRight } from "lucide-react";

interface Job {
  id: string;
  title: string;
  company: string;
  location: string;
  match_score: number;
  posted_at: string;
  salary_min?: number;
  salary_max?: number;
  job_type?: string;
}

export default function JobCardSimple({ job }: { job: Job }) {
  const formatSalary = (min?: number, max?: number) => {
    if (!min && !max) return null;
    const fmt = (n: number) => `$${(n / 1000).toFixed(0)}K`;
    if (min && max) return `${fmt(min)} - ${fmt(max)}`;
    return min ? `From ${fmt(min)}` : `Up to ${fmt(max || 0)}`;
  };

  const timeAgo = (date: string) => {
    const days = Math.floor((Date.now() - new Date(date).getTime()) / (1000 * 60 * 60 * 24));
    if (days === 0) return "Today";
    if (days === 1) return "Yesterday";
    if (days < 7) return `${days} days ago`;
    if (days < 30) return `${Math.floor(days / 7)} weeks ago`;
    return `${Math.floor(days / 30)} months ago`;
  };

  return (
    <Link href={`/jobs/${job.id}`} className="block bg-white rounded-xl p-6 border hover:border-blue-300 hover:shadow-md transition">
      <div className="flex justify-between items-start">
        <div>
          <h3 className="text-lg font-semibold mb-1">{job.title}</h3>
          <div className="flex items-center gap-4 text-gray-500 text-sm mb-3">
            <span className="flex items-center gap-1"><Building className="w-4 h-4" /> {job.company}</span>
            <span className="flex items-center gap-1"><MapPin className="w-4 h-4" /> {job.location}</span>
            {job.posted_at && <span className="flex items-center gap-1"><Clock className="w-4 h-4" /> {timeAgo(job.posted_at)}</span>}
          </div>
          {job.job_type && (
            <span className="inline-block px-3 py-1 bg-gray-100 text-gray-600 text-xs rounded-full">{job.job_type}</span>
          )}
        </div>
        <div className="text-right">
          <div className={`text-lg font-bold ${
            job.match_score >= 80 ? "text-green-600" :
            job.match_score >= 60 ? "text-yellow-600" : "text-gray-600"
          }`}>
            {job.match_score}%
          </div>
          <div className="text-xs text-gray-400">match</div>
        </div>
      </div>
      {formatSalary(job.salary_min, job.salary_max) && (
        <div className="mt-3 pt-3 border-t text-sm text-gray-600">
          Salary: {formatSalary(job.salary_min, job.salary_max)}
        </div>
      )}
    </Link>
  );
}
```

- [ ] **Step 3: Create JobDetails page with Apply button**

```typescript
// unnati/src/app/jobs/[id]/page.tsx
"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { MapPin, Building, Clock, Briefcase, ArrowLeft, Check } from "lucide-react";
import ApplyModal from "@/components/applications/ApplyModal";

export default function JobDetailPage() {
  const params = useParams();
  const [job, setJob] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showApplyModal, setShowApplyModal] = useState(false);

  useEffect(() => {
    fetch(`/api/jobs/listings/${params.id}`)
      .then((res) => res.json())
      .then((data) => setJob(data.job))
      .finally(() => setLoading(false));
  }, [params.id]);

  if (loading) return <div className="max-w-4xl mx-auto px-6 py-12">Loading...</div>;
  if (!job) return <div className="max-w-4xl mx-auto px-6 py-12">Job not found</div>;

  return (
    <div className="max-w-4xl mx-auto px-6 py-8">
      <a href="/jobs" className="inline-flex items-center gap-2 text-gray-500 hover:text-gray-700 mb-6">
        <ArrowLeft className="w-4 h-4" /> Back to Jobs
      </a>

      <div className="bg-white rounded-2xl p-8 border">
        <div className="flex justify-between items-start mb-6">
          <div>
            <h1 className="text-2xl font-bold mb-2">{job.title}</h1>
            <div className="flex items-center gap-4 text-gray-500">
              <span className="flex items-center gap-1"><Building className="w-5 h-5" /> {job.company}</span>
              <span className="flex items-center gap-1"><MapPin className="w-5 h-5" /> {job.location}</span>
            </div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-green-600">{job.match_score}%</div>
            <div className="text-sm text-gray-500">Match Score</div>
          </div>
        </div>

        {job.description && (
          <div className="prose max-w-none mb-8">
            <h2 className="text-lg font-semibold mb-4">Job Description</h2>
            <div className="whitespace-pre-wrap text-gray-700">{job.description}</div>
          </div>
        )}

        <button onClick={() => setShowApplyModal(true)}
          className="w-full py-4 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 flex items-center justify-center gap-2">
          <Check className="w-5 h-5" /> Apply for this Job
        </button>
      </div>

      {showApplyModal && (
        <ApplyModal job={job} onClose={() => setShowApplyModal(false)} />
      )}
    </div>
  );
}
```

- [ ] **Step 4: Create ApplyModal component**

```typescript
// unnati/src/components/applications/ApplyModal.tsx
"use client";

import { useState } from "react";
import { X, FileText, Mail, Check, Loader2 } from "lucide-react";

export default function ApplyModal({ job, onClose }: { job: any; onClose: () => void }) {
  const [generating, setGenerating] = useState(false);
  const [documents, setDocuments] = useState<{ resumeUrl?: string; coverLetter?: string } | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleGenerateDocuments = async () => {
    setGenerating(true);
    try {
      const res = await fetch("/api/documents/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jobId: job.id }),
      });
      const data = await res.json();
      setDocuments(data);
    } catch (err) {
      console.error("Generation failed:", err);
    } finally {
      setGenerating(false);
    }
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      await fetch(`/api/jobs/${job.id}/apply`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ documents }),
      });
      alert("Application submitted successfully!");
      onClose();
    } catch (err) {
      console.error("Submit failed:", err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b flex justify-between items-center">
          <h2 className="text-xl font-bold">Apply for {job.title}</h2>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          {!documents ? (
            <div className="text-center py-8">
              <p className="text-gray-600 mb-6">
                Unnati will generate a tailored resume and cover letter based on this job description.
              </p>
              <button
                onClick={handleGenerateDocuments}
                disabled={generating}
                className="px-8 py-4 bg-blue-600 text-white rounded-xl font-semibold disabled:opacity-50 flex items-center gap-2 mx-auto"
              >
                {generating ? <Loader2 className="w-5 h-5 animate-spin" /> : <FileText className="w-5 h-5" />}
                {generating ? "Generating..." : "Generate Custom Documents"}
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Resume Preview */}
              <div className="border rounded-xl p-4">
                <div className="flex items-center gap-2 mb-3">
                  <FileText className="w-5 h-5 text-blue-600" />
                  <h3 className="font-semibold">Tailored Resume</h3>
                  <a href={documents.resumeUrl} target="_blank" className="ml-auto text-blue-600 text-sm">View</a>
                </div>
                <p className="text-sm text-gray-500">Resume customized to highlight relevant skills for this position</p>
              </div>

              {/* Cover Letter Preview */}
              <div className="border rounded-xl p-4">
                <div className="flex items-center gap-2 mb-3">
                  <Mail className="w-5 h-5 text-blue-600" />
                  <h3 className="font-semibold">Cover Letter</h3>
                </div>
                <div className="prose prose-sm max-w-none text-gray-700 whitespace-pre-wrap">
                  {documents.coverLetter}
                </div>
              </div>

              <button
                onClick={handleSubmit}
                disabled={submitting}
                className="w-full py-4 bg-green-600 text-white rounded-xl font-semibold disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {submitting ? <Loader2 className="w-5 h-5 animate-spin" /> : <Check className="w-5 h-5" />}
                {submitting ? "Submitting..." : "Approve & Submit Application"}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 5: Commit job pages changes**

```bash
cd /home/deepak/Work/unnati
git add src/app/jobs/ src/components/jobs/ src/components/applications/
git commit -m "feat(jobs): clean job feed and details with apply flow"
```

---

## Task 5: Backend - Job Aggregation API

**Files:**
- Create: `unnati/src/lib/jobs/aggregator.ts`
- Create: `unnati/src/lib/jobs/scraper.ts`
- Create: `unnati/src/app/api/jobs/listings/route.ts`
- Create: `unnati/src/app/api/jobs/refresh/route.ts`
- Create: `unnati/src/app/api/jobs/[id]/apply/route.ts`
- Create: `unnati/src/app/api/documents/generate/route.ts`

- [ ] **Step 1: Create job aggregator for multi-portal search**

```typescript
// unnati/src/lib/jobs/aggregator.ts

interface SearchParams {
  keywords: string[];
  location: string;
  remoteOnly: boolean;
  portals: string[];
  experienceLevel: string;
}

interface JobListing {
  portal: string;
  portalJobId: string;
  title: string;
  company: string;
  location: string;
  description: string;
  url: string;
  salaryMin?: number;
  salaryMax?: number;
  jobType?: string;
  experienceLevel?: string;
  skills?: string[];
  postedAt?: string;
}

const PORTAL_CONFIGS = {
  linkedin: {
    searchUrl: "https://www.linkedin.com/jobs-guest/jobs/api/seeMoreJobPostings/search",
    headers: { "User-Agent": "Mozilla/5.0" },
  },
  indeed: {
    searchUrl: "https://www.indeed.com/jobs",
    headers: { "User-Agent": "Mozilla/5.0" },
  },
  naukri: {
    searchUrl: "https://www.naukri.com/jobs-search",
    headers: { "User-Agent": "Mozilla/5.0" },
  },
  glassdoor: {
    searchUrl: "https://www.glassdoor.com/Job/jobs.htm",
    headers: { "User-Agent": "Mozilla/5.0" },
  },
  foundit: {
    searchUrl: "https://www.foundit.in/jobs",
    headers: { "User-Agent": "Mozilla/5.0" },
  },
};

export async function searchAllPortals(params: SearchParams): Promise<JobListing[]> {
  const allJobs: JobListing[] = [];
  
  for (const portal of params.portals) {
    const config = PORTAL_CONFIGS[portal as keyof typeof PORTAL_CONFIGS];
    if (!config) continue;

    try {
      const jobs = await searchPortal(config, params);
      allJobs.push(...jobs);
    } catch (err) {
      console.error(`Failed to search ${portal}:`, err);
    }
  }

  return deduplicateJobs(allJobs);
}

async function searchPortal(config: typeof PORTAL_CONFIGS.linkedin, params: SearchParams): Promise<JobListing[]> {
  const query = params.keywords.join(" ");
  const location = params.location || "";
  
  // Build search URL based on portal
  const searchUrl = new URL(config.searchUrl);
  searchUrl.searchParams.set("keywords", query);
  if (location) searchUrl.searchParams.set("location", location);
  if (params.remoteOnly) searchUrl.searchParams.set("remote", "true");

  try {
    const response = await fetch(searchUrl.toString(), {
      headers: config.headers,
      signal: AbortSignal.timeout(10000),
    });

    if (!response.ok) {
      console.error(`Failed to fetch from ${config.searchUrl}: ${response.status}`);
      return [];
    }

    const html = await response.text();
    return parseJobs(html, Object.keys(PORTAL_CONFIGS).find(k => PORTAL_CONFIGS[k as keyof typeof PORTAL_CONFIGS] === config) || "unknown");
  } catch (err) {
    console.error(`Error searching portal:`, err);
    return [];
  }
}

function parseJobs(html: string, portal: string): JobListing[] {
  // Basic parsing - in production use cheerio or similar
  const jobs: JobListing[] = [];
  
  // For LinkedIn (example structure)
  if (portal === "linkedin") {
    const jobCardRegex = /data-job-id="(\d+)".*?<h3[^>]*>(.*?)<\/h3>.*?<span[^>]*>(.*?)<\/span>/gs;
    let match;
    while ((match = jobCardRegex.exec(html)) !== null) {
      jobs.push({
        portal,
        portalJobId: match[1],
        title: match[2].trim(),
        company: match[3].trim(),
        location: "",
        description: "",
        url: `https://www.linkedin.com/jobs/view/${match[1]}`,
      });
    }
  }

  // For Indeed (example structure)
  if (portal === "indeed") {
    const jobCardRegex = /data-jk="(\d+)".*?<h2[^>]*>.*?<a[^>]*>(.*?)<\/a>.*?<span[^>]*class="company".*?>(.*?)<\/span>/gs;
    let match;
    while ((match = jobCardRegex.exec(html)) !== null) {
      jobs.push({
        portal,
        portalJobId: match[1],
        title: match[2].trim(),
        company: match[3].trim(),
        location: "",
        description: "",
        url: `https://www.indeed.com/viewjob?jk=${match[1]}`,
      });
    }
  }

  return jobs;
}

function deduplicateJobs(jobs: JobListing[]): JobListing[] {
  const seen = new Map<string, JobListing>();
  
  for (const job of jobs) {
    const key = `${job.portal}:${job.portalJobId}`;
    if (!seen.has(key)) {
      seen.set(key, job);
    }
  }

  return Array.from(seen.values());
}

export function calculateMatchScore(job: JobListing, userProfile: {
  skills?: string[];
  preferredRoles?: string[];
}): number {
  let score = 50; // Base score

  if (userProfile.skills && job.skills) {
    const matchingSkills = userProfile.skills.filter(s =>
      job.skills?.some(js => js.toLowerCase().includes(s.toLowerCase()))
    );
    score += (matchingSkills.length / Math.max(userProfile.skills.length, 1)) * 30;
  }

  if (userProfile.preferredRoles) {
    const roleMatch = userProfile.preferredRoles.some(r =>
      job.title.toLowerCase().includes(r.toLowerCase())
    );
    if (roleMatch) score += 20;
  }

  return Math.min(Math.round(score), 100);
}
```

- [ ] **Step 2: Create listings API endpoint**

```typescript
// unnati/src/app/api/jobs/listings/route.ts
import { NextResponse } from "next/server";
import { getSupabase } from "@/lib/supabase";

export const runtime = "edge";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const limit = parseInt(searchParams.get("limit") || "50");
  const sort = searchParams.get("sort") || "fetched_at";
  const minScore = parseInt(searchParams.get("minScore") || "0");

  const supabase = getSupabase();
  if (!supabase) {
    return NextResponse.json({ error: "Database not available" }, { status: 500 });
  }

  let query = supabase
    .from("job_listings")
    .select("*")
    .order(sort === "match_score" ? "match_score" : "fetched_at", { ascending: false })
    .limit(limit);

  if (minScore > 0) {
    query = query.gte("match_score", minScore);
  }

  const { data: jobs, error } = await query;

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ jobs });
}
```

- [ ] **Step 3: Create refresh API endpoint**

```typescript
// unnati/src/app/api/jobs/refresh/route.ts
import { NextResponse } from "next/server";
import { getSupabase } from "@/lib/supabase";
import { searchAllPortals, calculateMatchScore } from "@/lib/jobs/aggregator";

export const runtime = "edge";

export async function POST(request: Request) {
  try {
    const supabase = getSupabase();
    if (!supabase) {
      return NextResponse.json({ error: "Database not available" }, { status: 500 });
    }

    // Get user preferences
    const { data: profile, error: profileError } = await supabase
      .from("user_profiles")
      .select("*")
      .single();

    if (profileError || !profile) {
      return NextResponse.json({ error: "Profile not found" }, { status: 404 });
    }

    const portals = profile.connected_portals || ["linkedin", "indeed"];
    const keywords = profile.preferred_roles || ["Software Engineer"];
    const location = profile.preferred_location || "";

    // Search all portals
    const jobs = await searchAllPortals({
      keywords,
      location,
      remoteOnly: false,
      portals,
      experienceLevel: profile.experience_level || "mid",
    });

    // Calculate match scores and save to database
    let saved = 0;
    for (const job of jobs) {
      const matchScore = calculateMatchScore(job, {
        skills: profile.skills || [],
        preferredRoles: profile.preferred_roles || [],
      });

      const { error: insertError } = await supabase
        .from("job_listings")
        .upsert({
          portal: job.portal,
          portal_job_id: job.portalJobId,
          title: job.title,
          company: job.company,
          location: job.location,
          description: job.description,
          url: job.url,
          salary_min: job.salaryMin,
          salary_max: job.salaryMax,
          job_type: job.jobType,
          experience_level: job.experienceLevel,
          skills: job.skills,
          posted_at: job.postedAt,
          match_score: matchScore,
          user_id: profile.id,
        }, {
          onConflict: "portal,portal_job_id",
        });

      if (!insertError) saved++;
    }

    return NextResponse.json({
      success: true,
      jobsFound: jobs.length,
      jobsSaved: saved,
    });

  } catch (error: any) {
    console.error("Job refresh error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
```

- [ ] **Step 4: Create document generation API**

```typescript
// unnati/src/app/api/documents/generate/route.ts
import { NextResponse } from "next/server";
import { getSupabase } from "@/lib/supabase";
import { tailorResume } from "@/lib/ai/tailor-resume";
import { generateCoverLetter } from "@/lib/ai/generate-cover";

export const runtime = "edge";

export async function POST(request: Request) {
  try {
    const { jobId } = await request.json();

    const supabase = getSupabase();
    if (!supabase) {
      return NextResponse.json({ error: "Database not available" }, { status: 500 });
    }

    // Get job details
    const { data: job, error: jobError } = await supabase
      .from("job_listings")
      .select("*")
      .eq("id", jobId)
      .single();

    if (jobError || !job) {
      return NextResponse.json({ error: "Job not found" }, { status: 404 });
    }

    // Get user profile and resume
    const { data: profile } = await supabase
      .from("user_profiles")
      .select("*")
      .single();

    if (!profile || !profile.resume_url) {
      return NextResponse.json({ error: "Profile or resume not found" }, { status: 400 });
    }

    // Fetch original resume
    const resumeResponse = await fetch(profile.resume_url);
    const originalResume = await resumeResponse.text();

    // Generate tailored documents
    const tailoredResume = await tailorResume(originalResume, job.description);
    const coverLetter = await generateCoverLetter(profile, job);

    return NextResponse.json({
      resumeUrl: tailoredResume,
      coverLetter,
    });

  } catch (error: any) {
    console.error("Document generation error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
```

- [ ] **Step 5: Create job apply API**

```typescript
// unnati/src/app/api/jobs/[id]/apply/route.ts
import { NextResponse } from "next/server";
import { getSupabase } from "@/lib/supabase";

export const runtime = "edge";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: jobId } = await params;
    const { documents } = await request.json();

    const supabase = getSupabase();
    if (!supabase) {
      return NextResponse.json({ error: "Database not available" }, { status: 500 });
    }

    // Get job details
    const { data: job } = await supabase
      .from("job_listings")
      .select("*")
      .eq("id", jobId)
      .single();

    if (!job) {
      return NextResponse.json({ error: "Job not found" }, { status: 404 });
    }

    // Create application
    const { data: application, error: appError } = await supabase
      .from("applications")
      .insert({
        company_name: job.company,
        job_title: job.title,
        job_url: job.url,
        job_id: job.id,
        status: "APPLIED",
        source_portal: job.portal,
        documents: documents || {},
      })
      .select()
      .single();

    if (appError) {
      return NextResponse.json({ error: appError.message }, { status: 500 });
    }

    // Remove from approval queue if exists
    await supabase
      .from("approval_queue")
      .delete()
      .eq("job_id", jobId);

    return NextResponse.json({ success: true, applicationId: application.id });

  } catch (error: any) {
    console.error("Apply error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
```

- [ ] **Step 6: Commit backend changes**

```bash
cd /home/deepak/Work/unnati
git add src/lib/jobs/ src/app/api/jobs/ src/app/api/documents/
git commit -m "feat(api): add job aggregation and document generation APIs"
```

---

## Task 6: Backend - AI Document Customization

**Files:**
- Create: `unnati/src/lib/ai/tailor-resume.ts`
- Create: `unnati/src/lib/ai/generate-cover.ts`
- Create: `unnati/src/lib/security/credential-vault.ts`
- Create: `unnati/src/app/api/portal/connect/route.ts`
- Create: `unnati/src/app/api/portal/disconnect/route.ts`
- Create: `unnati/src/app/api/approvals/route.ts`

- [ ] **Step 1: Create resume tailoring AI function**

```typescript
// unnati/src/lib/ai/tailor-resume.ts

interface TailorOptions {
  matchKeywords?: string[];
  emphasizeSkills?: string[];
  removeGaps?: boolean;
}

export async function tailorResume(
  originalResume: string,
  jobDescription: string,
  options: TailorOptions = {}
): Promise<string> {
  // Extract keywords from job description
  const keywords = extractKeywords(jobDescription);
  
  // Call AI to tailor resume
  const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
    },
    body: JSON.stringify({
      model: "anthropic/claude-3-haiku",
      messages: [
        {
          role: "system",
          content: `You are a professional resume writer. Tailor the resume to match the job description.
          - Add relevant keywords from the job posting
          - Emphasize matching skills and experiences
          - Remove or minimize irrelevant experiences
          - Keep the same format and structure
          - Return only the tailored resume text, no explanations.`
        },
        {
          role: "user",
          content: `Original Resume:\n${originalResume}\n\nJob Description:\n${jobDescription}`
        }
      ],
      max_tokens: 2000,
    }),
  });

  const data = await response.json();
  return data.choices?.[0]?.message?.content || originalResume;
}

function extractKeywords(text: string): string[] {
  // Simple keyword extraction - in production use NLP
  const commonSkills = [
    "JavaScript", "TypeScript", "Python", "React", "Node.js", "AWS", "Docker",
    "Kubernetes", "PostgreSQL", "MongoDB", "GraphQL", "REST API", "Git",
    "Agile", "Scrum", "Machine Learning", "Data Science", "SQL", "NoSQL",
  ];
  
  return commonSkills.filter(skill => 
    text.toLowerCase().includes(skill.toLowerCase())
  );
}
```

- [ ] **Step 2: Create cover letter generator**

```typescript
// unnati/src/lib/ai/generate-cover.ts

interface UserProfile {
  name?: string;
  email?: string;
  location?: string;
}

interface JobListing {
  title: string;
  company: string;
  description?: string;
  location?: string;
}

export async function generateCoverLetter(
  profile: UserProfile,
  job: JobListing
): Promise<string> {
  const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
    },
    body: JSON.stringify({
      model: "anthropic/claude-3-haiku",
      messages: [
        {
          role: "system",
          content: `You are a professional cover letter writer. Write a compelling, personalized cover letter.
          - Keep it to 3-4 paragraphs
          - Show enthusiasm for the role and company
          - Highlight relevant experience without repeating resume
          - End with a call to action
          - Use professional but conversational tone`
        },
        {
          role: "user",
          content: `Write a cover letter for:
          Name: ${profile.name || "Candidate"}
          Email: ${profile.email || "email@example.com"}
          Position: ${job.title}
          Company: ${job.company}
          Location: ${job.location || "Not specified"}
          Job Description: ${job.description || "No description provided"}
          
          Keep it concise and impactful.`
        }
      ],
      max_tokens: 1500,
    }),
  });

  const data = await response.json();
  return data.choices?.[0]?.message?.content || "";
}
```

- [ ] **Step 3: Create credential vault with encryption**

```typescript
// unnati/src/lib/security/credential-vault.ts

import { createCipheriv, createDecipheriv, randomBytes } from "crypto";

const ALGORITHM = "aes-256-gcm";
const KEY = process.env.CREDENTIAL_ENCRYPTION_KEY || "default-key-change-in-production!!";

function getKey(): Buffer {
  return Buffer.from(KEY.padEnd(32).slice(0, 32));
}

export function encryptPassword(plaintext: string): string {
  const iv = randomBytes(16);
  const cipher = createCipheriv(ALGORITHM, getKey(), iv);
  
  let encrypted = cipher.update(plaintext, "utf8", "hex");
  encrypted += cipher.final("hex");
  
  const authTag = cipher.getAuthTag().toString("hex");
  
  return `${iv.toString("hex")}:${authTag}:${encrypted}`;
}

export function decryptPassword(encrypted: string): string {
  const [ivHex, authTagHex, encryptedData] = encrypted.split(":");
  
  const iv = Buffer.from(ivHex, "hex");
  const authTag = Buffer.from(authTagHex, "hex");
  
  const decipher = createDecipheriv(ALGORITHM, getKey(), iv);
  decipher.setAuthTag(authTag);
  
  let decrypted = decipher.update(encryptedData, "hex", "utf8");
  decrypted += decipher.final("utf8");
  
  return decrypted;
}
```

- [ ] **Step 4: Create portal connect API**

```typescript
// unnati/src/app/api/portal/connect/route.ts
import { NextResponse } from "next/server";
import { getSupabase } from "@/lib/supabase";
import { encryptPassword } from "@/lib/security/credential-vault";

export const runtime = "edge";

export async function POST(request: Request) {
  try {
    const { portal, email, password } = await request.json();

    if (!portal || !email || !password) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const validPortals = ["linkedin", "indeed", "naukri", "glassdoor", "foundit"];
    if (!validPortals.includes(portal)) {
      return NextResponse.json({ error: "Invalid portal" }, { status: 400 });
    }

    const supabase = getSupabase();
    if (!supabase) {
      return NextResponse.json({ error: "Database not available" }, { status: 500 });
    }

    // Get user ID from profile
    const { data: profile } = await supabase
      .from("user_profiles")
      .select("id")
      .single();

    if (!profile) {
      return NextResponse.json({ error: "Profile not found" }, { status: 404 });
    }

    // Encrypt password
    const encryptedPassword = encryptPassword(password);

    // Upsert credential
    const { error } = await supabase
      .from("portal_credentials")
      .upsert({
        user_id: profile.id,
        portal,
        email,
        password_encrypted: encryptedPassword,
      }, {
        onConflict: "user_id,portal",
      });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    // Update connected portals in profile
    const { data: currentProfile } = await supabase
      .from("user_profiles")
      .select("connected_portals")
      .single();

    const connectedPortals = currentProfile?.connected_portals || [];
    if (!connectedPortals.includes(portal)) {
      await supabase
        .from("user_profiles")
        .update({ connected_portals: [...connectedPortals, portal] })
        .eq("id", profile.id);
    }

    return NextResponse.json({ success: true });

  } catch (error: any) {
    console.error("Portal connect error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
```

- [ ] **Step 5: Create portal disconnect API**

```typescript
// unnati/src/app/api/portal/disconnect/route.ts
import { NextResponse } from "next/server";
import { getSupabase } from "@/lib/supabase";

export const runtime = "edge";

export async function DELETE(request: Request) {
  try {
    const { portal } = await request.json();

    const supabase = getSupabase();
    if (!supabase) {
      return NextResponse.json({ error: "Database not available" }, { status: 500 });
    }

    const { data: profile } = await supabase
      .from("user_profiles")
      .select("id, connected_portals")
      .single();

    if (!profile) {
      return NextResponse.json({ error: "Profile not found" }, { status: 404 });
    }

    // Delete credential
    await supabase
      .from("portal_credentials")
      .delete()
      .eq("user_id", profile.id)
      .eq("portal", portal);

    // Update connected portals
    const connectedPortals = (profile.connected_portals || []).filter(p => p !== portal);
    await supabase
      .from("user_profiles")
      .update({ connected_portals: connectedPortals })
      .eq("id", profile.id);

    return NextResponse.json({ success: true });

  } catch (error: any) {
    console.error("Portal disconnect error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
```

- [ ] **Step 6: Create approvals API**

```typescript
// unnati/src/app/api/approvals/route.ts
import { NextResponse } from "next/server";
import { getSupabase } from "@/lib/supabase";

export const runtime = "edge";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status") || "pending";

  const supabase = getSupabase();
  if (!supabase) {
    return NextResponse.json({ error: "Database not available" }, { status: 500 });
  }

  const { data: profile } = await supabase
    .from("user_profiles")
    .select("id")
    .single();

  if (!profile) {
    return NextResponse.json({ error: "Profile not found" }, { status: 404 });
  }

  const { data: approvals, error } = await supabase
    .from("approval_queue")
    .select("*, job:job_listings(*)")
    .eq("user_id", profile.id)
    .eq("status", status)
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ data: approvals });
}

export async function POST(request: Request) {
  try {
    const { jobId, status } = await request.json();

    const supabase = getSupabase();
    if (!supabase) {
      return NextResponse.json({ error: "Database not available" }, { status: 500 });
    }

    const { data: profile } = await supabase
      .from("user_profiles")
      .select("id")
      .single();

    if (!profile) {
      return NextResponse.json({ error: "Profile not found" }, { status: 404 });
    }

    // Update or create approval record
    const { error } = await supabase
      .from("approval_queue")
      .upsert({
        user_id: profile.id,
        job_id: jobId,
        status,
        resolved_at: status !== "pending" ? new Date().toISOString() : null,
      }, {
        onConflict: "user_id,job_id",
      });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true });

  } catch (error: any) {
    console.error("Approval error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
```

- [ ] **Step 7: Commit security and approvals changes**

```bash
cd /home/deepak/Work/unnati
git add src/lib/ai/ src/lib/security/ src/app/api/portal/ src/app/api/approvals/
git commit -m "feat(ai): add document generation and credential vault"
```

---

## Task 7: Testing & Build Verification

**Files:**
- None (test existing functionality)

- [ ] **Step 1: Run TypeScript check**

Run: `cd /home/deepak/Work/unnati && npx tsc --noEmit`
Expected: No errors (or fix any type errors)

- [ ] **Step 2: Run lint check**

Run: `cd /home/deepak/Work/unnati && npm run lint`
Expected: No errors

- [ ] **Step 3: Run build**

Run: `cd /home/deepak/Work/unnati && npm run build`
Expected: Build completes successfully

- [ ] **Step 4: Fix any build errors**

Fix any TypeScript or build errors found in previous steps.

- [ ] **Step 5: Commit build fixes**

```bash
cd /home/deepak/Work/unnati
git add -A
git commit -m "fix: resolve build errors from rebrand changes"
```

---

## Task 8: Documentation Update

**Files:**
- Modify: `unnati/README.md`
- Modify: `unnati/SETUP.md`

- [ ] **Step 1: Update README with new features**

Update README.md to reflect:
- New simplified user flow
- Portal connections
- Auto-apply feature
- Clean terminology

- [ ] **Step 2: Update SETUP.md**

Add section about:
- Portal credential setup
- Database schema requirements
- New API endpoints

- [ ] **Step 3: Commit documentation**

```bash
cd /home/deepak/Work/unnati
git add README.md SETUP.md
git commit -m "docs: update documentation for rebrand"
```

---

## Summary

| Task | Description | Steps |
|------|-------------|-------|
| Task 1 | Database Schema Updates | 10 |
| Task 2 | Onboarding Redesign | 9 |
| Task 3 | Dashboard Redesign | 6 |
| Task 4 | Job Feed & Details | 5 |
| Task 5 | Backend Job Aggregation API | 6 |
| Task 6 | AI Document Customization | 7 |
| Task 7 | Testing & Build | 5 |
| Task 8 | Documentation | 3 |

**Total: 51 steps**
