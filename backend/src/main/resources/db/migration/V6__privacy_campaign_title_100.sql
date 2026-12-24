-- Keep V5 immutable for installations which already applied it.
ALTER TABLE privacy_rating_campaigns ALTER COLUMN title TYPE VARCHAR(100);
