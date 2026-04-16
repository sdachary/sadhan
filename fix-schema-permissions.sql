-- Grant schema usage permissions to anon and authenticated roles
GRANT USAGE ON SCHEMA unnati TO anon, authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA unnati TO anon, authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA unnati TO anon, authenticated;

-- Verify permissions
SELECT 
    grantee, 
    table_schema, 
    privilege_type 
FROM information_schema.table_privileges 
WHERE table_schema = 'unnati' AND grantee IN ('anon', 'authenticated');
