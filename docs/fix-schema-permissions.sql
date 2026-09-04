-- Grant schema usage permissions to anon and authenticated roles.
-- NOTE: anon must NOT receive table privileges — it is governed by RLS (which returns
-- zero rows for anon) plus the single public SELECT on job_listings. Granting ALL to
-- anon here re-opens the RLS bypass this hardening pass closes.
GRANT USAGE ON SCHEMA unnati TO anon, authenticated;
GRANT SELECT ON unnati.job_listings TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA unnati TO authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA unnati TO authenticated;

-- Verify permissions
SELECT 
    grantee, 
    table_schema, 
    privilege_type 
FROM information_schema.table_privileges 
WHERE table_schema = 'unnati' AND grantee IN ('anon', 'authenticated');
