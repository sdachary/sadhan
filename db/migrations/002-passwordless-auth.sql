-- 002 — passwordless auth (email OTP + magic link).
--
-- sadhan no longer stores passwords: a sign-in is proved by a six-digit code
-- or a one-time link, both emailed (the same shape as sampada's worker). Only
-- the SHA-256 hash of the secret is stored — the raw code or link never
-- touches the database, and both are single-use and expiring.
--
-- Apply with: scripts/apply-migrations.sh (or AUTO_MIGRATE=1 on the deploy).

CREATE TABLE IF NOT EXISTS sadhan.auth_challenges (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email      TEXT NOT NULL,
  user_id    TEXT,
  purpose    TEXT NOT NULL CHECK (purpose IN ('otp', 'magic_link')),
  code_hash  TEXT NOT NULL,
  attempts   INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  expires_at TIMESTAMPTZ NOT NULL,
  used_at    TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS auth_challenges_email_idx
  ON sadhan.auth_challenges (email, purpose, created_at DESC);
CREATE INDEX IF NOT EXISTS auth_challenges_expires_at_idx
  ON sadhan.auth_challenges (expires_at);

-- Only the service-role client reaches this table from the API.
ALTER TABLE sadhan.auth_challenges ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON sadhan.auth_challenges FROM anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON sadhan.auth_challenges TO service_role;

-- Passwordless: no password material, and no password-reset or email
-- verification token tables. The OTP / magic-link challenge above replaces
-- both (verifying a challenge proves the address, so email_verified is set
-- when the session is issued).
ALTER TABLE sadhan.user_profiles DROP COLUMN IF EXISTS password_hash;
ALTER TABLE sadhan.user_profiles DROP COLUMN IF EXISTS password_salt;
ALTER TABLE sadhan.user_profiles DROP COLUMN IF EXISTS password_iterations;
DROP TABLE IF EXISTS sadhan.password_reset_tokens;
DROP TABLE IF EXISTS sadhan.verification_tokens;

INSERT INTO sadhan.schema_meta (key, value)
VALUES ('schema_version', '2')
ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now();

-- PostgREST caches the schema, so the new table has to be announced. The
-- NOTIFY is delivered when this transaction commits.
NOTIFY pgrst, 'reload schema';
