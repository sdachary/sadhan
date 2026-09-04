-- Hardening: resume bucket storage RLS (ACHA-164)
-- Files are stored under <user_id>/<filename> so ownership can be derived from the folder prefix.
-- Requires the bucket to be PRIVATE (public=false) in Supabase dashboard.
-- Run against unnati schema on India VM PostgreSQL.

-- Drop any pre-existing permissive storage policies on the resumes bucket
DROP POLICY IF EXISTS "resumes_public_read" ON storage.objects;
DROP POLICY IF EXISTS "resumes_all" ON storage.objects;

-- Owner can read/write/delete only objects under their own user-id folder
CREATE POLICY "resumes_owner_all" ON storage.objects
    FOR ALL
    TO authenticated
    USING (bucket_id = 'resumes' AND (storage.foldername(name))[1] = auth.uid()::text)
    WITH CHECK (bucket_id = 'resumes' AND (storage.foldername(name))[1] = auth.uid()::text);

-- Revoke anonymous/public access to the resumes bucket
-- NOTE: Do NOT grant broad permissions on storage.objects to authenticated.
-- The RLS policy above already enforces owner-only access per bucket.
REVOKE ALL ON storage.objects FROM anon;
