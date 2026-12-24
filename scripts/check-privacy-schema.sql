-- Run with psql on a disposable PostgreSQL database; nothing is retained.
\set ON_ERROR_STOP on
BEGIN;
CREATE SCHEMA privacy_module_schema_check;
SET LOCAL search_path TO privacy_module_schema_check;
\ir ../backend/src/main/resources/db/migration/V5__privacy_rating.sql
INSERT INTO privacy_rating_campaigns VALUES
('12345678-1234-4234-8234-123456789abc', 'Schema check', repeat('f',512), 3, false, now());
INSERT INTO privacy_ratings VALUES
('12345678-1234-4234-8234-123456789001', '12345678-1234-4234-8234-123456789abc', repeat('a',64), 'abc', 'def', now());
DO $$
BEGIN
  BEGIN
    INSERT INTO privacy_ratings VALUES
    ('12345678-1234-4234-8234-123456789002', '12345678-1234-4234-8234-123456789abc', repeat('a',64), 'abd', 'dee', now());
    RAISE EXCEPTION 'Duplicate voter was accepted';
  EXCEPTION WHEN unique_violation THEN NULL; END;
  BEGIN
    INSERT INTO privacy_rating_campaigns VALUES
    ('12345678-1234-4234-8234-123456789abd', 'Second open batch', repeat('e',512), 3, false, now());
    RAISE EXCEPTION 'Two open batches were accepted';
  EXCEPTION WHEN unique_violation THEN NULL; END;
  BEGIN
    INSERT INTO privacy_ratings VALUES
    ('12345678-1234-4234-8234-123456789003', '12345678-1234-4234-8234-123456789999', repeat('b',64), 'abc', 'def', now());
    RAISE EXCEPTION 'Missing campaign was accepted';
  EXCEPTION WHEN foreign_key_violation THEN NULL; END;
END $$;
UPDATE privacy_rating_campaigns SET closed=true;
INSERT INTO privacy_rating_campaigns VALUES
('12345678-1234-4234-8234-123456789abd', 'Next batch', repeat('e',512), 3, false, now());
ROLLBACK;
\echo 'PASS: migration, unique voter, single open campaign, foreign key and next campaign'
