-- Drop and recreate schema
DROP SCHEMA IF EXISTS unnati CASCADE;
CREATE SCHEMA unnati;

-- Create tables in unnati schema
CREATE TABLE unnati.user_profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email TEXT UNIQUE NOT NULL,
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

-- Create indexes
CREATE INDEX idx_user_profiles_email ON unnati.user_profiles(email);
CREATE INDEX idx_applications_user_id ON unnati.applications(user_id);
CREATE INDEX idx_applications_status ON unnati.applications(status);
CREATE INDEX idx_applications_applied_at ON unnati.applications(applied_at);
CREATE INDEX idx_ai_cache_user_id ON unnati.ai_cache(user_id);
CREATE INDEX idx_activities_user_id ON unnati.activities(user_id);
CREATE INDEX idx_notifications_user_id ON unnati.notifications(user_id);

-- Enable RLS
ALTER TABLE unnati.user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE unnati.applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE unnati.ai_cache ENABLE ROW LEVEL SECURITY;
ALTER TABLE unnati.activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE unnati.notifications ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "allow_all" ON unnati.user_profiles FOR ALL USING (true);
CREATE POLICY "allow_all" ON unnati.applications FOR ALL USING (true);
CREATE POLICY "allow_all" ON unnati.ai_cache FOR ALL USING (true);
CREATE POLICY "allow_all" ON unnati.activities FOR ALL USING (true);
CREATE POLICY "allow_all" ON unnati.notifications FOR ALL USING (true);