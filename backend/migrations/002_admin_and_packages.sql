-- Add admin auth tables, package fields, and fix existing data issues.
-- Safe to run multiple times on existing databases.

ALTER TABLE packages
    ADD COLUMN IF NOT EXISTS package_type VARCHAR(50) NOT NULL DEFAULT 'International',
    ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

ALTER TABLE packages
    ALTER COLUMN review_count SET DEFAULT 0;

UPDATE packages
SET package_type = 'Domestic'
WHERE LOWER(COALESCE(country, '')) = 'india'
  AND package_type = 'International';

UPDATE destinations
SET country = 'Maldives'
WHERE name = 'Maldives'
  AND country = 'India';

UPDATE packages
SET image_url = '/images/Bali.avif'
WHERE title = 'Bali Escape'
  AND (image_url IS NULL OR image_url = '');

CREATE TABLE IF NOT EXISTS admin_users (
    id BIGSERIAL PRIMARY KEY,
    username VARCHAR(60) NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS admin_sessions (
    token_hash CHAR(64) PRIMARY KEY,
    admin_id BIGINT NOT NULL REFERENCES admin_users(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    expires_at TIMESTAMPTZ NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_admin_sessions_expires_at
    ON admin_sessions(expires_at);

CREATE TABLE IF NOT EXISTS admin_login_attempts (
    id BIGSERIAL PRIMARY KEY,
    ip_address VARCHAR(64) NOT NULL,
    attempted_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_admin_login_attempts_ip_time
    ON admin_login_attempts(ip_address, attempted_at DESC);
