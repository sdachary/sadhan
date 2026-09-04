-- Phase 23 DPDP: Fix RLS policies — replace FOR ALL USING (true) with user-scoped policies
-- Run against unnati schema on India VM PostgreSQL.

-- Drop all dangerous blanket policies
DROP POLICY IF EXISTS "allow_all" ON unnati.user_profiles;
DROP POLICY IF EXISTS "allow_all" ON unnati.applications;
DROP POLICY IF EXISTS "allow_all" ON unnati.ai_cache;
DROP POLICY IF EXISTS "allow_all" ON unnati.activities;
DROP POLICY IF EXISTS "allow_all" ON unnati.notifications;
DROP POLICY IF EXISTS "portal_credentials_all" ON unnati.portal_credentials;
DROP POLICY IF EXISTS "job_listings_all" ON unnati.job_listings;
DROP POLICY IF EXISTS "application_documents_all" ON unnati.application_documents;
DROP POLICY IF EXISTS "approval_queue_all" ON unnati.approval_queue;
DROP POLICY IF EXISTS "user_ai_settings_all" ON unnati.user_ai_settings;
DROP POLICY IF EXISTS "compute_runners_all" ON unnati.compute_runners;
DROP POLICY IF EXISTS "scan_jobs_all" ON unnati.scan_jobs;
DROP POLICY IF EXISTS "verification_tokens_all" ON unnati.verification_tokens;

-- User-scoped policies: users can only access their own data
CREATE POLICY "user_self" ON unnati.user_profiles
    FOR ALL USING (id = auth.uid());

CREATE POLICY "user_self" ON unnati.applications
    FOR ALL USING (user_id = auth.uid());

CREATE POLICY "user_self" ON unnati.ai_cache
    FOR ALL USING (user_id = auth.uid());

CREATE POLICY "user_self" ON unnati.activities
    FOR ALL USING (user_id = auth.uid());

CREATE POLICY "user_self" ON unnati.notifications
    FOR ALL USING (user_id = auth.uid());

CREATE POLICY "user_self" ON unnati.portal_credentials
    FOR ALL USING (user_id = auth.uid());

CREATE POLICY "user_self" ON unnati.application_documents
    FOR ALL USING (user_id = auth.uid());

CREATE POLICY "user_self" ON unnati.approval_queue
    FOR ALL USING (user_id = auth.uid());

CREATE POLICY "user_self" ON unnati.user_ai_settings
    FOR ALL USING (user_id = auth.uid());

-- Job listings: everyone can read, only own user_id can write
DROP POLICY IF EXISTS "job_listings_all" ON unnati.job_listings;
CREATE POLICY "job_listings_read" ON unnati.job_listings
    FOR SELECT USING (true);
CREATE POLICY "job_listings_write" ON unnati.job_listings
    FOR INSERT WITH CHECK (user_id = auth.uid());
CREATE POLICY "job_listings_update" ON unnati.job_listings
    FOR UPDATE USING (user_id = auth.uid());
CREATE POLICY "job_listings_delete" ON unnati.job_listings
    FOR DELETE USING (user_id = auth.uid());

-- Add user_id to application_documents if missing (required for RLS)
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_schema = 'unnati' AND table_name = 'application_documents' AND column_name = 'user_id'
    ) THEN
        ALTER TABLE unnati.application_documents
            ADD COLUMN user_id UUID REFERENCES unnati.user_profiles(id) ON DELETE CASCADE;
        UPDATE unnati.application_documents ad
            SET user_id = a.user_id
            FROM unnati.applications a
            WHERE ad.application_id = a.id AND ad.user_id IS NULL;
        ALTER TABLE unnati.application_documents ALTER COLUMN user_id SET NOT NULL;
    END IF;
END $$;

-- Revoke dangerous anon permissions
REVOKE ALL ON unnati.user_profiles FROM anon;
REVOKE ALL ON unnati.applications FROM anon;
REVOKE ALL ON unnati.ai_cache FROM anon;
REVOKE ALL ON unnati.activities FROM anon;
REVOKE ALL ON unnati.notifications FROM anon;
REVOKE ALL ON unnati.portal_credentials FROM anon;
REVOKE ALL ON unnati.application_documents FROM anon;
REVOKE ALL ON unnati.approval_queue FROM anon;
REVOKE ALL ON unnati.user_ai_settings FROM anon;
REVOKE ALL ON unnati.consent_records FROM anon;

-- Allow anon to read job listings (public data)
GRANT SELECT ON unnati.job_listings TO anon;

-- Rate limits don't have user_id; keep as-is but protect
DROP POLICY IF EXISTS "allow_all" ON unnati.rate_limits;
REVOKE ALL ON unnati.rate_limits FROM anon;
