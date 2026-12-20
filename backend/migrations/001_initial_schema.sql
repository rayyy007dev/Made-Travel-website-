CREATE TABLE IF NOT EXISTS destinations (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    country VARCHAR(100),
    description TEXT,
    image_url TEXT,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE destinations
    ADD COLUMN IF NOT EXISTS image_url TEXT,
    ADD COLUMN IF NOT EXISTS is_active BOOLEAN NOT NULL DEFAULT TRUE;

CREATE UNIQUE INDEX IF NOT EXISTS destinations_name_unique_idx
    ON destinations(name);

CREATE TABLE IF NOT EXISTS packages (
    id BIGSERIAL PRIMARY KEY,
    title VARCHAR(150) NOT NULL,
    destination_id BIGINT REFERENCES destinations(id) ON DELETE SET NULL,
    country VARCHAR(100),
    package_type VARCHAR(50) NOT NULL DEFAULT 'International',
    days VARCHAR(30),
    price INTEGER,
    old_price INTEGER,
    description TEXT,
    review_count INTEGER NOT NULL DEFAULT 0,
    image_url TEXT,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS packages_title_destination_key
    ON packages(title, destination_id);

CREATE TABLE IF NOT EXISTS bookings (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(254) NOT NULL,
    phone VARCHAR(30) NOT NULL,
    destination VARCHAR(100) NOT NULL,
    travel_date DATE NOT NULL,
    travelers VARCHAR(10) NOT NULL,
    package_type VARCHAR(50) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'pending',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS newsletter_subscribers (
    id BIGSERIAL PRIMARY KEY,
    email VARCHAR(254) NOT NULL UNIQUE,
    subscribed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS feedback (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(254),
    rating SMALLINT NOT NULL CHECK (rating BETWEEN 1 AND 5),
    comment TEXT NOT NULL,
    is_published BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO destinations (name, country)
VALUES
    ('Bali', 'Indonesia'),
    ('Dubai', 'United Arab Emirates'),
    ('Maldives', 'Maldives'),
    ('Goa', 'India'),
    ('Kerala', 'India'),
    ('Manali', 'India'),
    ('Singapore', 'Singapore'),
    ('Paris', 'France')
ON CONFLICT (name) DO NOTHING;

INSERT INTO packages
    (title, destination_id, country, package_type, days, price, old_price, description, review_count, image_url)
SELECT 'Bali Escape', id, 'Indonesia', 'International', '5 Days', 49999, 59999,
       'Beaches, culture, and island adventures.', 0, '/images/Bali.avif'
FROM destinations WHERE name = 'Bali'
ON CONFLICT (title, destination_id) DO NOTHING;
