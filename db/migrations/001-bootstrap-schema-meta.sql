-- 001 — bootstrap the schema-version ledger.
--
-- The deploy pipeline ships code only; it never runs migrations. The DB
-- records the schema version it is on (sadhan.schema_meta) and each build
-- declares the version it needs (db/migrations/version.json). When the DB is
-- behind, /api/health answers 503, so the deploy's health gate blocks the
-- release and names the migration to apply.
--
-- Apply with: scripts/apply-migrations.sh
--
-- Every migration file must end by stamping its own version, so a migration
-- applied by hand is recorded exactly like one applied by the script.

CREATE TABLE IF NOT EXISTS sadhan.schema_meta (
  key        TEXT PRIMARY KEY,
  value      TEXT NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Only the service-role client reads this (the health check).
ALTER TABLE sadhan.schema_meta ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON sadhan.schema_meta FROM anon;
GRANT SELECT ON sadhan.schema_meta TO service_role;

INSERT INTO sadhan.schema_meta (key, value)
VALUES ('schema_version', '1')
ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now();
