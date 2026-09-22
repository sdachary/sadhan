-- Phase 23 DPDP: Account deletion function
-- SUPERSEDED 2026-09-22: wrong schema (unnati vs live sadhan), instant delete,
-- and destroys consent_records (DPDP evidence). Do NOT apply. Replaced by
-- schema-migration-deletion-requests.sql (48h cancellable workflow).
-- Call via: supabase.rpc('delete_user_account', { p_user_id: '...' })

CREATE OR REPLACE FUNCTION unnati.delete_user_account(p_user_id UUID)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = unnati
AS $$
BEGIN
  DELETE FROM notifications WHERE user_id = p_user_id;
  DELETE FROM activities WHERE user_id = p_user_id;
  DELETE FROM ai_cache WHERE user_id = p_user_id;
  DELETE FROM application_documents WHERE application_id IN (
    SELECT id FROM applications WHERE user_id = p_user_id
  );
  DELETE FROM applications WHERE user_id = p_user_id;
  DELETE FROM portal_credentials WHERE user_id = p_user_id;
  DELETE FROM approval_queue WHERE user_id = p_user_id;
  DELETE FROM consent_records WHERE user_id = p_user_id;
  DELETE FROM user_ai_settings WHERE user_id = p_user_id;
  DELETE FROM job_listings WHERE user_id = p_user_id;
  DELETE FROM user_profiles WHERE id = p_user_id;
END;
$$;
