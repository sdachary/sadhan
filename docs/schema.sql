-- Drop existing tables
DROP TABLE IF EXISTS notifications CASCADE;
DROP TABLE IF EXISTS activities CASCADE;
DROP TABLE IF EXISTS ai_cache CASCADE;
DROP TABLE IF EXISTS applications CASCADE;
DROP TABLE IF EXISTS rate_limits CASCADE;
DROP TABLE IF EXISTS user_profiles CASCADE;

-- Create schema
CREATE SCHEMA IF NOT EXISTS unnati;

-- Create tables in unnati schema
CREATE TABLE unnati.user_profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT,
    name TEXT,
    preferences JSONB DEFAULT '{}',
    resume_url TEXT,
    is_active BOOLEAN DEFAULT true,
    match_threshold INT DEFAULT 70,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE unnati.applications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES unnati.user_profiles(id) ON DELETE CASCADE NOT NULL,
    company_name TEXT NOT NULL,
    job_title TEXT NOT NULL,
    job_url TEXT,
    status TEXT DEFAULT 'FOUND',
    match_score INT,
    applied_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE unnati.ai_cache (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES unnati.user_profiles(id) ON DELETE CASCADE NOT NULL,
    cache_key TEXT NOT NULL,
    content JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    expires_at TIMESTAMPTZ,
    UNIQUE(user_id, cache_key)
);

CREATE TABLE unnati.activities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES unnati.user_profiles(id) ON DELETE CASCADE NOT NULL,
    type TEXT NOT NULL,
    message TEXT NOT NULL,
    metadata JSONB,
    read BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE unnati.notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES unnati.user_profiles(id) ON DELETE CASCADE NOT NULL,
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    type TEXT DEFAULT 'info',
    data JSONB,
    read BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE unnati.rate_limits (
    key TEXT PRIMARY KEY,
    count INT DEFAULT 1,
    reset_at TIMESTAMPTZ NOT NULL
);

-- Portal credentials (AES-256-GCM encrypted)
CREATE TABLE unnati.portal_credentials (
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
CREATE TABLE unnati.application_documents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    application_id UUID REFERENCES unnati.applications(id) ON DELETE CASCADE,
    user_id UUID REFERENCES unnati.user_profiles(id) ON DELETE CASCADE NOT NULL,
    resume_url TEXT,
    cover_letter TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Approval queue for auto-apply
CREATE TABLE unnati.approval_queue (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES unnati.user_profiles(id) ON DELETE CASCADE NOT NULL,
    job_id UUID REFERENCES unnati.job_listings(id) ON DELETE CASCADE NOT NULL,
    status TEXT DEFAULT 'pending',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    resolved_at TIMESTAMPTZ,
    UNIQUE(user_id, job_id)
);

-- Enable RLS
ALTER TABLE unnati.user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE unnati.applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE unnati.ai_cache ENABLE ROW LEVEL SECURITY;
ALTER TABLE unnati.activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE unnati.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE unnati.rate_limits ENABLE ROW LEVEL SECURITY;

-- User-scoped policies
CREATE POLICY "user_self" ON unnati.user_profiles FOR ALL USING (id = auth.uid());
CREATE POLICY "user_self" ON unnati.applications FOR ALL USING (user_id = auth.uid());
CREATE POLICY "user_self" ON unnati.ai_cache FOR ALL USING (user_id = auth.uid());
CREATE POLICY "user_self" ON unnati.activities FOR ALL USING (user_id = auth.uid());
CREATE POLICY "user_self" ON unnati.notifications FOR ALL USING (user_id = auth.uid());
CREATE POLICY "rate_limits_admin" ON unnati.rate_limits FOR ALL USING (true);

-- Index for rate limit cleanup
CREATE INDEX IF NOT EXISTS idx_rate_limits_reset_at ON unnati.rate_limits(reset_at);

-- Add new columns to user_profiles
ALTER TABLE unnati.user_profiles ADD COLUMN IF NOT EXISTS preferred_roles TEXT[];
ALTER TABLE unnati.user_profiles ADD COLUMN IF NOT EXISTS preferred_location TEXT;
ALTER TABLE unnati.user_profiles ADD COLUMN IF NOT EXISTS connected_portals TEXT[];
ALTER TABLE unnati.user_profiles ADD COLUMN IF NOT EXISTS auto_apply_enabled BOOLEAN DEFAULT false;
ALTER TABLE unnati.user_profiles ADD COLUMN IF NOT EXISTS search_frequency TEXT DEFAULT 'daily';

-- Add new columns to applications
ALTER TABLE unnati.applications ADD COLUMN IF NOT EXISTS job_id UUID REFERENCES unnati.job_listings(id);
ALTER TABLE unnati.applications ADD COLUMN IF NOT EXISTS documents JSONB;
ALTER TABLE unnati.applications ADD COLUMN IF NOT EXISTS source_portal TEXT;

-- Enable RLS on new tables
ALTER TABLE unnati.portal_credentials ENABLE ROW LEVEL SECURITY;
ALTER TABLE unnati.job_listings ENABLE ROW LEVEL SECURITY;
ALTER TABLE unnati.application_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE unnati.approval_queue ENABLE ROW LEVEL SECURITY;

-- RLS policies for new tables
CREATE POLICY "portal_credentials_self" ON unnati.portal_credentials FOR ALL USING (user_id = auth.uid());
CREATE POLICY "job_listings_read" ON unnati.job_listings FOR SELECT USING (true);
CREATE POLICY "job_listings_write" ON unnati.job_listings FOR INSERT WITH CHECK (user_id = auth.uid());
CREATE POLICY "job_listings_update" ON unnati.job_listings FOR UPDATE USING (user_id = auth.uid());
CREATE POLICY "job_listings_delete" ON unnati.job_listings FOR DELETE USING (user_id = auth.uid());
CREATE POLICY "application_documents_self" ON unnati.application_documents FOR ALL USING (user_id = auth.uid());
CREATE POLICY "approval_queue_self" ON unnati.approval_queue FOR ALL USING (user_id = auth.uid());

-- Indexes for new tables
CREATE INDEX IF NOT EXISTS idx_job_listings_user_id ON unnati.job_listings(user_id);
CREATE INDEX IF NOT EXISTS idx_job_listings_match_score ON unnati.job_listings(match_score);
CREATE INDEX IF NOT EXISTS idx_approval_queue_user_id ON unnati.approval_queue(user_id);
CREATE INDEX IF NOT EXISTS idx_approval_queue_status ON unnati.approval_queue(status);
CREATE INDEX IF NOT EXISTS idx_applications_job_id ON unnati.applications(job_id);