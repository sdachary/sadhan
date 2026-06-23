-- Migration: Add learning_plans table for skill gap analysis persistence
-- Schema: unnati
-- Run: psql -d $SUPABASE_DB -f docs/schema-migration-learning-plans.sql

CREATE TABLE IF NOT EXISTS unnati.learning_plans (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES unnati.user_profiles(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT,
    target_role TEXT,
    gaps JSONB NOT NULL DEFAULT '[]',
    weekly_plan JSONB NOT NULL DEFAULT '[]',
    difficulty TEXT DEFAULT 'beginner',
    total_duration TEXT DEFAULT '1 month',
    prerequisites TEXT[] DEFAULT '{}',
    is_archived BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_learning_plans_user_id ON unnati.learning_plans(user_id);
CREATE INDEX IF NOT EXISTS idx_learning_plans_archived ON unnati.learning_plans(is_archived);

ALTER TABLE unnati.learning_plans ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies WHERE tablename = 'learning_plans' AND policyname = 'learning_plans_self'
    ) THEN
        CREATE POLICY learning_plans_self ON unnati.learning_plans
            FOR ALL USING (user_id = auth.uid());
    END IF;
END $$;

COMMENT ON TABLE unnati.learning_plans IS 'Persisted learning plans from skill gap analysis';
