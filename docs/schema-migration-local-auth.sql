-- Local auth (replaces the retired Better-Auth service).
-- Passwords are PBKDF2-SHA256 hashes in user_profiles. Sessions are signed
-- JWTs; only their SHA-256 hashes are stored so logout can revoke them.
-- Verification and password-reset tokens are hashed, expiring and single-use.

ALTER TABLE sadhan.user_profiles ADD COLUMN IF NOT EXISTS password_hash TEXT;
ALTER TABLE sadhan.user_profiles ADD COLUMN IF NOT EXISTS password_salt TEXT;
ALTER TABLE sadhan.user_profiles ADD COLUMN IF NOT EXISTS password_iterations INTEGER;
ALTER TABLE sadhan.user_profiles ADD COLUMN IF NOT EXISTS email_verified BOOLEAN DEFAULT false;
ALTER TABLE sadhan.user_profiles ADD COLUMN IF NOT EXISTS email_verified_at TIMESTAMPTZ;

CREATE TABLE IF NOT EXISTS sadhan.sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL,
  token_hash TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  expires_at TIMESTAMPTZ NOT NULL
);

CREATE INDEX IF NOT EXISTS sessions_user_id_idx
  ON sadhan.sessions (user_id);
CREATE INDEX IF NOT EXISTS sessions_expires_at_idx
  ON sadhan.sessions (expires_at);

CREATE TABLE IF NOT EXISTS sadhan.verification_tokens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL,
  token_hash TEXT NOT NULL UNIQUE,
  email TEXT NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  used_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS verification_tokens_user_id_idx
  ON sadhan.verification_tokens (user_id);
CREATE INDEX IF NOT EXISTS verification_tokens_expires_at_idx
  ON sadhan.verification_tokens (expires_at);

CREATE TABLE IF NOT EXISTS sadhan.password_reset_tokens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT,
  email TEXT NOT NULL,
  token_hash TEXT NOT NULL UNIQUE,
  expires_at TIMESTAMPTZ NOT NULL,
  used_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS password_reset_tokens_email_idx
  ON sadhan.password_reset_tokens (email);
CREATE INDEX IF NOT EXISTS password_reset_tokens_expires_at_idx
  ON sadhan.password_reset_tokens (expires_at);

-- Only the service-role client reaches these tables from the API.
ALTER TABLE sadhan.sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE sadhan.verification_tokens ENABLE ROW LEVEL SECURITY;
ALTER TABLE sadhan.password_reset_tokens ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON sadhan.sessions FROM anon;
REVOKE ALL ON sadhan.verification_tokens FROM anon;
REVOKE ALL ON sadhan.password_reset_tokens FROM anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON sadhan.sessions TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON sadhan.verification_tokens TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON sadhan.password_reset_tokens TO service_role;

-- sadhan.deletion_requests (DPDP erasure) predates this migration and was the
-- one table in the schema without a service_role grant, so the purge route
-- could not read or delete from it.
GRANT SELECT, INSERT, UPDATE, DELETE ON sadhan.deletion_requests TO service_role;
