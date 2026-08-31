CREATE TABLE unnati.compute_runners (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES unnati.user_profiles(id) ON DELETE CASCADE NOT NULL,
    name TEXT NOT NULL,
    token_hash TEXT NOT NULL UNIQUE,
    status TEXT NOT NULL DEFAULT 'active',
    last_seen_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE unnati.scan_jobs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES unnati.user_profiles(id) ON DELETE CASCADE NOT NULL,
    runner_id UUID REFERENCES unnati.compute_runners(id) ON DELETE SET NULL,
    status TEXT NOT NULL DEFAULT 'queued',
    prefs JSONB NOT NULL DEFAULT '{}'::jsonb,
    result_ids UUID[],
    error TEXT,
    claimed_at TIMESTAMPTZ,
    started_at TIMESTAMPTZ,
    finished_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE unnati.compute_runners ENABLE ROW LEVEL SECURITY;
CREATE POLICY "compute_runners_all" ON unnati.compute_runners FOR ALL USING (true);

ALTER TABLE unnati.scan_jobs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "scan_jobs_all" ON unnati.scan_jobs FOR ALL USING (true);