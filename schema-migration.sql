-- Migration script: Add new tables and columns for unnati rebrand
-- Safe to run on existing database (uses IF NOT EXISTS)

-- Create schema if not exists
CREATE SCHEMA IF NOT EXISTS unnati;

-- ============================================
-- NEW TABLES
-- ============================================

-- Portal credentials (AES-256-GCM encrypted)
CREATE TABLE IF NOT EXISTS unnati.portal_credentials (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES unnati.user_profiles(id) ON DELETE CASCADE NOT NULL,
    portal TEXT NOT NULL,
    email TEXT NOT NULL,
    password_encrypted TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id, portal)
);

-- Unified job listings (deduplicated)
CREATE TABLE IF NOT EXISTS unnati.job_listings (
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
    job_type TEXT,
    experience_level TEXT,
    skills TEXT[],
    posted_at TIMESTAMPTZ,
    fetched_at TIMESTAMPTZ DEFAULT NOW(),
    match_score INT,
    user_id UUID REFERENCES unnati.user_profiles(id) ON DELETE CASCADE,
    UNIQUE(portal, portal_job_id)
);

-- Customized application documents
CREATE TABLE IF NOT EXISTS unnati.application_documents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    application_id UUID REFERENCES unnati.applications(id) ON DELETE CASCADE,
    resume_url TEXT,
    cover_letter TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Approval queue for auto-apply
CREATE TABLE IF NOT EXISTS unnati.approval_queue (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES unnati.user_profiles(id) ON DELETE CASCADE NOT NULL,
    job_id UUID REFERENCES unnati.job_listings(id) ON DELETE CASCADE NOT NULL,
    status TEXT DEFAULT 'pending',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    resolved_at TIMESTAMPTZ,
    UNIQUE(user_id, job_id)
);

-- ============================================
-- NEW COLUMNS
-- ============================================

-- Add new columns to user_profiles
ALTER TABLE unnati.user_profiles ADD COLUMN IF NOT EXISTS preferred_roles TEXT[];
ALTER TABLE unnati.user_profiles ADD COLUMN IF NOT EXISTS preferred_location TEXT;
ALTER TABLE unnati.user_profiles ADD COLUMN IF NOT EXISTS connected_portals TEXT[];
ALTER TABLE unnati.user_profiles ADD COLUMN IF NOT EXISTS auto_apply_enabled BOOLEAN DEFAULT false;
ALTER TABLE unnati.user_profiles ADD COLUMN IF NOT EXISTS search_frequency TEXT DEFAULT 'daily';

-- Add new columns to applications
ALTER TABLE unnati.applications ADD COLUMN IF NOT EXISTS job_id UUID;
ALTER TABLE unnati.applications ADD COLUMN IF NOT EXISTS documents JSONB;
ALTER TABLE unnati.applications ADD COLUMN IF NOT EXISTS source_portal TEXT;

-- Add foreign key constraint separately (may fail if job_listings doesn't exist yet)
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'unnati' AND table_name = 'job_listings') THEN
        ALTER TABLE unnati.applications DROP CONSTRAINT IF EXISTS applications_job_id_fkey;
        ALTER TABLE unnati.applications ADD CONSTRAINT applications_job_id_fkey 
            FOREIGN KEY (job_id) REFERENCES unnati.job_listings(id) ON DELETE SET NULL;
    END IF;
END $$;

-- ============================================
-- RLS POLICIES
-- ============================================

-- Enable RLS on new tables
ALTER TABLE unnati.portal_credentials ENABLE ROW LEVEL SECURITY;
ALTER TABLE unnati.job_listings ENABLE ROW LEVEL SECURITY;
ALTER TABLE unnati.application_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE unnati.approval_queue ENABLE ROW LEVEL SECURITY;

-- Create policies (ignore if already exists)
DO $$
BEGIN
    CREATE POLICY "portal_credentials_all" ON unnati.portal_credentials FOR ALL USING (true);
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
    CREATE POLICY "job_listings_all" ON unnati.job_listings FOR ALL USING (true);
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
    CREATE POLICY "application_documents_all" ON unnati.application_documents FOR ALL USING (true);
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
    CREATE POLICY "approval_queue_all" ON unnati.approval_queue FOR ALL USING (true);
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- ============================================
-- INDEXES
-- ============================================

CREATE INDEX IF NOT EXISTS idx_job_listings_user_id ON unnati.job_listings(user_id);
CREATE INDEX IF NOT EXISTS idx_job_listings_match_score ON unnati.job_listings(match_score);
CREATE INDEX IF NOT EXISTS idx_approval_queue_user_id ON unnati.approval_queue(user_id);
CREATE INDEX IF NOT EXISTS idx_approval_queue_status ON unnati.approval_queue(status);
CREATE INDEX IF NOT EXISTS idx_applications_job_id ON unnati.applications(job_id);

-- ============================================
-- VERIFICATION
-- ============================================

SELECT 'Migration complete!' as status;
SELECT table_name FROM information_schema.tables WHERE table_schema = 'unnati' ORDER BY table_name;
