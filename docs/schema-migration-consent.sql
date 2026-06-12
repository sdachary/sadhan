-- Migration: Add consent_records table for DPDP Act 2023 compliance
-- Schema: unnati
-- Run: psql -d $SUPABASE_DB -f schema-migration-consent.sql

CREATE TABLE IF NOT EXISTS unnati.consent_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES unnati.user_profiles(id) ON DELETE CASCADE,
    feature TEXT NOT NULL,
    granted BOOLEAN NOT NULL,
    granted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    revoked_at TIMESTAMPTZ,
    metadata JSONB DEFAULT '{}',
    CONSTRAINT unique_active_consent UNIQUE (user_id, feature, granted_at)
);

CREATE INDEX IF NOT EXISTS idx_consent_records_user_id ON unnati.consent_records(user_id);
CREATE INDEX IF NOT EXISTS idx_consent_records_feature ON unnati.consent_records(feature);

ALTER TABLE unnati.consent_records ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies WHERE tablename = 'consent_records' AND policyname = 'consent_records_self'
    ) THEN
        CREATE POLICY consent_records_self ON unnati.consent_records
            FOR ALL USING (user_id = auth.uid());
    END IF;
END $$;

COMMENT ON TABLE unnati.consent_records IS 'Granular per-feature consent records per DPDP Act 2023';

-- Add a privacy_notice_accepted column to user_profiles if not present
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_schema = 'unnati' AND table_name = 'user_profiles' AND column_name = 'privacy_notice_version'
    ) THEN
        ALTER TABLE unnati.user_profiles ADD COLUMN privacy_notice_version INT DEFAULT 0;
        ALTER TABLE unnati.user_profiles ADD COLUMN privacy_notice_accepted_at TIMESTAMPTZ;
    END IF;
END $$;
