CREATE TABLE privacy_rating_campaigns (
    id UUID PRIMARY KEY,
    title VARCHAR(80) NOT NULL,
    public_modulus VARCHAR(512) NOT NULL,
    minimum_responses INTEGER NOT NULL CHECK (minimum_responses BETWEEN 3 AND 100),
    closed BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL
);
CREATE TABLE privacy_ratings (
    id UUID PRIMARY KEY,
    campaign_id UUID NOT NULL REFERENCES privacy_rating_campaigns(id),
    voter_hash VARCHAR(64) NOT NULL,
    speed_ciphertext VARCHAR(1024) NOT NULL,
    quality_ciphertext VARCHAR(1024) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL,
    CONSTRAINT privacy_one_vote UNIQUE (campaign_id, voter_hash)
);
CREATE INDEX privacy_campaign_recent ON privacy_rating_campaigns (closed, created_at DESC);
-- Serialize simultaneous creation as well as ordinary application-level checks.
CREATE UNIQUE INDEX privacy_one_open_campaign ON privacy_rating_campaigns (closed) WHERE closed = FALSE;
