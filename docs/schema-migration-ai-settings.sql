CREATE TABLE unnati.user_ai_settings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES unnati.user_profiles(id) ON DELETE CASCADE NOT NULL,
    provider TEXT NOT NULL DEFAULT 'groq',
    api_key_encrypted TEXT NOT NULL,
    model TEXT NOT NULL DEFAULT 'llama-3.3-70b-versatile',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id)
);

ALTER TABLE unnati.user_ai_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "user_ai_settings_self" ON unnati.user_ai_settings
    FOR ALL USING (user_id = auth.uid());
