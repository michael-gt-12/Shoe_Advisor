-- ==========================================================
-- SMART SHOE ADVISOR - SUPABASE POSTGRESQL SCHEMA & SEED
-- Compatible with Supabase SQL Editor and direct PostgreSQL
-- ==========================================================

-- 1. Users Table
CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    full_name TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'user',
    is_verified BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. User Profiles Table
CREATE TABLE IF NOT EXISTS user_profiles (
    user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    full_name TEXT NOT NULL,
    shoe_size TEXT,
    budget_from INTEGER,
    budget_to INTEGER,
    foot_width TEXT,
    arch_type TEXT,
    activities JSONB DEFAULT '[]'::jsonb,
    preferred_brands JSONB DEFAULT '[]'::jsonb,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Consultations Table
CREATE TABLE IF NOT EXISTS consultations (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    mode TEXT NOT NULL,
    title TEXT NOT NULL,
    preview_note TEXT,
    authenticity_status TEXT,
    shoe_price_etb INTEGER,
    saved_count INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Messages Table
CREATE TABLE IF NOT EXISTS messages (
    id TEXT PRIMARY KEY,
    consultation_id TEXT NOT NULL REFERENCES consultations(id) ON DELETE CASCADE,
    sender TEXT NOT NULL,
    content TEXT NOT NULL,
    recommendations JSONB,
    context_state JSONB,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Uploaded Photos Table
CREATE TABLE IF NOT EXISTS uploaded_photos (
    id TEXT PRIMARY KEY,
    consultation_id TEXT NOT NULL REFERENCES consultations(id) ON DELETE CASCADE,
    angle TEXT NOT NULL,
    url TEXT NOT NULL,
    name TEXT NOT NULL,
    size_bytes INTEGER NOT NULL,
    status TEXT NOT NULL,
    progress_percent INTEGER DEFAULT 100,
    error_msg TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Shoe Evaluations Table
CREATE TABLE IF NOT EXISTS evaluations (
    id TEXT PRIMARY KEY,
    consultation_id TEXT UNIQUE NOT NULL REFERENCES consultations(id) ON DELETE CASCADE,
    brand TEXT NOT NULL,
    model TEXT NOT NULL,
    user_price_etb INTEGER NOT NULL,
    where_bought TEXT,
    notes TEXT,
    fit_quality_score REAL NOT NULL,
    confidence TEXT NOT NULL,
    confidence_explanation TEXT NOT NULL,
    scoring_version TEXT NOT NULL,
    authenticity_outcome TEXT NOT NULL,
    authenticity_supports JSONB NOT NULL DEFAULT '[]'::jsonb,
    authenticity_concerns JSONB NOT NULL DEFAULT '[]'::jsonb,
    authenticity_disclaimer TEXT NOT NULL,
    dimension_scores JSONB NOT NULL DEFAULT '[]'::jsonb,
    reference_range_min INTEGER NOT NULL,
    reference_range_max INTEGER NOT NULL,
    market_estimate_min INTEGER NOT NULL,
    market_estimate_max INTEGER NOT NULL,
    sources JSONB NOT NULL DEFAULT '[]'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. Favorites Table
CREATE TABLE IF NOT EXISTS favorites (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    consultation_id TEXT NOT NULL REFERENCES consultations(id) ON DELETE CASCADE,
    recommendation_id TEXT,
    evaluation_id TEXT,
    title TEXT NOT NULL,
    price_range TEXT NOT NULL,
    brand TEXT,
    model TEXT,
    saved_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. Model Submissions Table
CREATE TABLE IF NOT EXISTS model_submissions (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    user_name TEXT NOT NULL,
    user_email TEXT NOT NULL,
    brand TEXT NOT NULL,
    model TEXT NOT NULL,
    category TEXT NOT NULL,
    reference_price_etb INTEGER NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending',
    admin_note TEXT,
    image_url TEXT,
    cloudinary_public_id TEXT,
    description TEXT,
    typical_activities JSONB DEFAULT '[]'::jsonb,
    submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    reviewed_at TIMESTAMPTZ
);

-- 9. Catalog Shoes Table
CREATE TABLE IF NOT EXISTS catalog_shoes (
    id TEXT PRIMARY KEY,
    brand TEXT NOT NULL,
    model TEXT NOT NULL,
    category TEXT NOT NULL,
    reference_price_min INTEGER NOT NULL,
    reference_price_max INTEGER NOT NULL,
    typical_activities JSONB NOT NULL DEFAULT '[]'::jsonb,
    build_quality_indicator TEXT NOT NULL,
    verified BOOLEAN NOT NULL DEFAULT TRUE,
    image_url TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10. Admin Audit Logs Table (FR-103)
CREATE TABLE IF NOT EXISTS admin_audit_logs (
    id TEXT PRIMARY KEY,
    admin_id TEXT NOT NULL,
    admin_name TEXT NOT NULL,
    action TEXT NOT NULL,
    target_type TEXT NOT NULL,
    target_id TEXT NOT NULL,
    details TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 11. Feedback Table (FR-093, FR-095)
CREATE TABLE IF NOT EXISTS feedback (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    consultation_id TEXT NOT NULL REFERENCES consultations(id) ON DELETE CASCADE,
    message_id TEXT,
    is_helpful BOOLEAN NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 12. System Health Table
CREATE TABLE IF NOT EXISTS system_health (
    name TEXT PRIMARY KEY,
    status TEXT NOT NULL,
    latency_ms INTEGER NOT NULL,
    last_checked TEXT NOT NULL
);

-- 13. AI Daily Usage Table
CREATE TABLE IF NOT EXISTS ai_daily_usage (
    date TEXT PRIMARY KEY,
    calls INTEGER NOT NULL
);

-- 14. System Metrics Table
CREATE TABLE IF NOT EXISTS system_metrics (
    metric_key TEXT PRIMARY KEY,
    metric_value REAL NOT NULL,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ==========================================================
-- INITIAL SEED DATA
-- ==========================================================

-- Seed Users
INSERT INTO users (id, email, full_name, role, is_verified, created_at)
VALUES 
  ('u-1', 'michael@example.com', 'Michael Tekle', 'user', TRUE, NOW()),
  ('u-admin', 'admin@shoeadvisor.et', 'Admin User', 'admin', TRUE, NOW()),
  ('u-2', 'abebe@example.com', 'Abebe Kebede', 'user', TRUE, NOW()),
  ('u-3', 'selam@example.com', 'Selam Haile', 'user', TRUE, NOW()),
  ('u-4', 'yonas@example.com', 'Yonas T.', 'user', FALSE, NOW()),
  ('u-5', 'dawit@example.com', 'Dawit M.', 'user', TRUE, NOW())
ON CONFLICT (id) DO NOTHING;

-- Seed Profile for Michael
INSERT INTO user_profiles (user_id, full_name, shoe_size, budget_from, budget_to, foot_width, arch_type, activities, preferred_brands, updated_at)
VALUES (
  'u-1',
  'Michael Tekle',
  '42',
  1500,
  4000,
  'regular',
  'medium',
  '["Walking", "Casual"]'::jsonb,
  '["Nike", "Adidas", "Anbessa"]'::jsonb,
  NOW()
)
ON CONFLICT (user_id) DO NOTHING;

-- Seed Consultations
INSERT INTO consultations (id, user_id, mode, title, preview_note, authenticity_status, shoe_price_etb, saved_count, created_at, updated_at)
VALUES
  ('c-1', 'u-1', 'discovery', 'Everyday walking shoes', 'Yesterday · 2 saved', NULL, NULL, 2, NOW() - INTERVAL '1 day', NOW() - INTERVAL '1 day'),
  ('c-2', 'u-1', 'evaluation', 'Leather loafers, 4,200 ETB', '3 days ago · Suspicious', 'Suspicious', 4200, 0, NOW() - INTERVAL '3 days', NOW() - INTERVAL '3 days'),
  ('c-3', 'u-1', 'discovery', 'Football boots for turf', 'Last week', NULL, NULL, 0, NOW() - INTERVAL '7 days', NOW() - INTERVAL '7 days')
ON CONFLICT (id) DO NOTHING;

-- Seed Catalog
INSERT INTO catalog_shoes (id, brand, model, category, reference_price_min, reference_price_max, typical_activities, build_quality_indicator, verified, created_at)
VALUES
  ('cat-1', 'Anbessa Shoe', 'Classic Oxford 201', 'Dress Shoes', 3200, 3900, '["Work", "Formal", "Daily"]'::jsonb, 'Full grain Ethiopian calfskin, Goodyear welted sole', TRUE, NOW()),
  ('cat-2', 'Nike', 'Air Zoom Pegasus 40', 'Running Shoes', 7800, 9500, '["Running", "Walking", "Training"]'::jsonb, 'Engineered mesh, dual Zoom Air units', TRUE, NOW()),
  ('cat-3', 'Tikur Abay', 'Highland Trekker Boot', 'Boots', 4200, 5400, '["Work", "Hiking", "Heavy duty"]'::jsonb, 'Heavy duty cowhide, oil-resistant lugged sole', TRUE, NOW()),
  ('cat-4', 'Adidas', 'Stan Smith Classic', 'Casual Sneakers', 5500, 7200, '["Casual", "Walking"]'::jsonb, 'Synthetic leather upper, rubber cupsole', TRUE, NOW())
ON CONFLICT (id) DO NOTHING;

-- Seed Model Submissions
INSERT INTO model_submissions (id, user_id, user_name, user_email, brand, model, category, reference_price_etb, status, admin_note, submitted_at, reviewed_at)
VALUES
  ('sub-1', 'u-1', 'Michael Tekle', 'michael@example.com', 'Anbessa Shoe', 'Classic Brogue 402', 'Dress / Oxford', 3600, 'pending', NULL, NOW() - INTERVAL '2 days', NULL),
  ('sub-2', 'u-2', 'Abebe Kebede', 'abebe@example.com', 'Tikur Abay', 'Highland Work Boot', 'Work & Safety Boots', 4800, 'pending', NULL, NOW() - INTERVAL '3 days', NULL),
  ('sub-3', 'u-3', 'Selam Haile', 'selam@example.com', 'Nike', 'Pegasus 40 Ethiopian Edition', 'Running Shoes', 8500, 'approved', 'Verified with official East Africa Nike catalogue.', NOW() - INTERVAL '7 days', NOW() - INTERVAL '6 days'),
  ('sub-4', 'u-4', 'Yonas T.', 'yonas@example.com', 'Adidas', 'Samba OG Green Stripes Fake Batch', 'Sneakers', 1200, 'rejected', 'Known non-authentic replica serial; cannot be accepted as catalog baseline.', NOW() - INTERVAL '8 days', NOW() - INTERVAL '7 days'),
  ('sub-5', 'u-5', 'Dawit M.', 'dawit@example.com', 'Peacock Shoe', 'Sheba Derby Brown', 'Casual Leather', 3200, 'pending', NULL, NOW() - INTERVAL '1 day', NULL),
  ('sub-6', 'u-1', 'Michael Tekle', 'michael@example.com', 'Kangaroo Shoe', 'Campus Sneaker Vulcanized', 'Sneakers', 2400, 'pending', NULL, NOW() - INTERVAL '12 hours', NULL),
  ('sub-7', 'u-2', 'Abebe Kebede', 'abebe@example.com', 'Puma', 'Suede Classic XXI', 'Lifestyle', 4600, 'pending', NULL, NOW() - INTERVAL '6 hours', NULL)
ON CONFLICT (id) DO NOTHING;

-- Seed System Health
INSERT INTO system_health (name, status, latency_ms, last_checked)
VALUES
  ('Gemini API', 'Operational', 340, '1 min ago'),
  ('Cloudinary', 'Operational', 120, '2 mins ago'),
  ('PostgreSQL (Supabase)', 'Operational', 18, 'Just now'),
  ('Search provider', 'Degraded', 1250, '5 mins ago')
ON CONFLICT (name) DO UPDATE SET status = excluded.status, latency_ms = excluded.latency_ms, last_checked = excluded.last_checked;

-- Seed AI Daily Usage
INSERT INTO ai_daily_usage (date, calls)
VALUES
  ('Oct 14', 140),
  ('Oct 18', 180),
  ('Oct 22', 160),
  ('Oct 26', 240),
  ('Oct 30', 220),
  ('Nov 03', 310),
  ('Nov 07', 290),
  ('Nov 11', 412)
ON CONFLICT (date) DO UPDATE SET calls = excluded.calls;

-- Seed System Metrics
INSERT INTO system_metrics (metric_key, metric_value, updated_at)
VALUES
  ('ai_calls_today', 412, NOW()),
  ('ai_quota_max', 1000, NOW()),
  ('error_rate_percent', 0.8, NOW()),
  ('new_users_week', 18, NOW())
ON CONFLICT (metric_key) DO UPDATE SET metric_value = excluded.metric_value, updated_at = excluded.updated_at;
