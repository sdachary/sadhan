-- Email-link verification (Bite 8)
-- Adds verification columns to user_profiles and a verification_tokens table.
-- Tokens are single-use, hashed (sha256), expiring. Resend rate capped in app via rate_limits.

DO $$ BEGIN
    ALTER TABLE unnati.user_profiles
        ADD COLUMN IF NOT EXISTS email_verified BOOLEAN DEFAULT false;
    ALTER TABLE unnati.user_profiles
        ADD COLUMN IF NOT EXISTS email_verified_at TIMESTAMPTZ;
EXCEPTION WHEN duplicate_column THEN
    NULL;
END $$;

CREATE TABLE IF NOT EXISTS unnati.verification_tokens (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES unnati.user_profiles(id) ON DELETE CASCADE,
    token_hash TEXT NOT NULL UNIQUE,
    email TEXT NOT NULL,
    expires_at TIMESTAMPTZ NOT NULL,
    used_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE unnati.verification_tokens ENABLE ROW LEVEL SECURITY;
CREATE POLICY IF NOT EXISTS "verification_tokens_self" ON unnati.verification_tokens
    FOR ALL USING (user_id = auth.uid());

CREATE INDEX IF NOT EXISTS idx_verification_tokens_user_id ON unnati.verification_tokens(user_id);
CREATE INDEX IF NOT EXISTS idx_verification_tokens_expires ON unnati.verification_tokens(expires_at);
