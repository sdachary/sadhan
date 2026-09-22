-- DPDP: timed deletion-request workflow (replaces instant untracked delete).
-- Flow: POST /api/account/delete (confirmed) -> row status=pending,
-- scheduled_for = requested_at + 48h. DELETE cancels. A daily systemd timer
-- POSTs /api/account/purge (x-cron-secret) which erases app data for due rows
-- and stamps completed_at. consent_records is NEVER purged (legal evidence).

CREATE TABLE IF NOT EXISTS sadhan.deletion_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'cancelled', 'completed')),
  requested_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  scheduled_for TIMESTAMPTZ NOT NULL,
  completed_at TIMESTAMPTZ,
  cancelled_at TIMESTAMPTZ,
  cancel_token UUID NOT NULL DEFAULT gen_random_uuid()
);

-- One pending request per user (allows re-request after cancel/complete).
CREATE UNIQUE INDEX IF NOT EXISTS deletion_requests_one_pending
  ON sadhan.deletion_requests (user_id) WHERE status = 'pending';
