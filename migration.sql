-- ============================================================
-- BELLA LUXE — Schema Migration
-- Run this in Supabase SQL Editor:
-- https://supabase.com/dashboard/project/epzjkxslcqhaexipxxzf/sql/new
-- ============================================================

-- ── settings: Add key/value columns ────────────────────────
ALTER TABLE settings ADD COLUMN IF NOT EXISTS key TEXT UNIQUE;
ALTER TABLE settings ADD COLUMN IF NOT EXISTS value TEXT;

-- ── categories: Add parent_id and display_order ─────────────
ALTER TABLE categories ADD COLUMN IF NOT EXISTS parent_id UUID REFERENCES categories(id) ON DELETE SET NULL;
ALTER TABLE categories ADD COLUMN IF NOT EXISTS display_order INTEGER DEFAULT 0;

-- ── products: Add all missing columns ───────────────────────
ALTER TABLE products ADD COLUMN IF NOT EXISTS stock_quantity INTEGER DEFAULT 0;
ALTER TABLE products ADD COLUMN IF NOT EXISTS compare_at_price NUMERIC(10,2);
ALTER TABLE products ADD COLUMN IF NOT EXISTS is_trending BOOLEAN DEFAULT FALSE;
ALTER TABLE products ADD COLUMN IF NOT EXISTS is_new_arrival BOOLEAN DEFAULT FALSE;
ALTER TABLE products ADD COLUMN IF NOT EXISTS is_best_seller BOOLEAN DEFAULT FALSE;
ALTER TABLE products ADD COLUMN IF NOT EXISTS view_count INTEGER DEFAULT 0;
ALTER TABLE products ADD COLUMN IF NOT EXISTS low_stock_threshold INTEGER DEFAULT 5;
ALTER TABLE products ADD COLUMN IF NOT EXISTS color TEXT;
ALTER TABLE products ADD COLUMN IF NOT EXISTS labels JSONB DEFAULT '[]';
-- Sync stock_quantity with existing stock column
UPDATE products SET stock_quantity = stock WHERE stock_quantity = 0 AND stock IS NOT NULL;

-- ── product_images: Add missing columns ─────────────────────
ALTER TABLE product_images ADD COLUMN IF NOT EXISTS path TEXT;
ALTER TABLE product_images ADD COLUMN IF NOT EXISTS display_order INTEGER DEFAULT 0;
ALTER TABLE product_images ADD COLUMN IF NOT EXISTS is_primary BOOLEAN DEFAULT FALSE;
-- Sync path with image_url, display_order with sort_order
UPDATE product_images SET path = image_url WHERE path IS NULL AND image_url IS NOT NULL;
UPDATE product_images SET display_order = sort_order WHERE sort_order IS NOT NULL;

-- ── banners: Add missing columns ─────────────────────────────
ALTER TABLE banners ADD COLUMN IF NOT EXISTS image_path TEXT;
ALTER TABLE banners ADD COLUMN IF NOT EXISTS link_url TEXT;
ALTER TABLE banners ADD COLUMN IF NOT EXISTS display_order INTEGER DEFAULT 0;
-- Sync from existing columns
UPDATE banners SET image_path = image WHERE image_path IS NULL AND image IS NOT NULL;
UPDATE banners SET display_order = sort_order WHERE sort_order IS NOT NULL;

-- ── instagram_posts: Add missing columns ─────────────────────
ALTER TABLE instagram_posts ADD COLUMN IF NOT EXISTS image_path TEXT;
ALTER TABLE instagram_posts ADD COLUMN IF NOT EXISTS link_url TEXT;
ALTER TABLE instagram_posts ADD COLUMN IF NOT EXISTS display_order INTEGER DEFAULT 0;
-- Sync
UPDATE instagram_posts SET image_path = image WHERE image_path IS NULL AND image IS NOT NULL;
UPDATE instagram_posts SET display_order = sort_order WHERE sort_order IS NOT NULL;

-- ── orders: Add missing columns ──────────────────────────────
ALTER TABLE orders ADD COLUMN IF NOT EXISTS shipping_fee NUMERIC(10,2) DEFAULT 0;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS discount_amount NUMERIC(10,2) DEFAULT 0;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS promo_code TEXT;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS locale TEXT DEFAULT 'fr';
-- Sync from existing
UPDATE orders SET shipping_fee = shipping WHERE shipping_fee = 0 AND shipping IS NOT NULL;
UPDATE orders SET discount_amount = discount WHERE discount_amount = 0 AND discount IS NOT NULL;

-- ── order_items: Add missing line_total ───────────────────────
ALTER TABLE order_items ADD COLUMN IF NOT EXISTS line_total NUMERIC(10,2);
UPDATE order_items SET line_total = unit_price * quantity WHERE line_total IS NULL;

-- ── delivery_estimates: Add missing columns ───────────────────
ALTER TABLE delivery_estimates ADD COLUMN IF NOT EXISTS courier TEXT DEFAULT 'Standard';
ALTER TABLE delivery_estimates ADD COLUMN IF NOT EXISTS min_hours INTEGER DEFAULT 24;
ALTER TABLE delivery_estimates ADD COLUMN IF NOT EXISTS max_hours INTEGER DEFAULT 72;
ALTER TABLE delivery_estimates ADD COLUMN IF NOT EXISTS display_order INTEGER DEFAULT 0;

-- ── promo_codes: Add aliases ──────────────────────────────────
ALTER TABLE promo_codes ADD COLUMN IF NOT EXISTS type TEXT;
ALTER TABLE promo_codes ADD COLUMN IF NOT EXISTS value NUMERIC(10,2);
ALTER TABLE promo_codes ADD COLUMN IF NOT EXISTS min_order_amount NUMERIC(10,2) DEFAULT 0;
ALTER TABLE promo_codes ADD COLUMN IF NOT EXISTS times_used INTEGER DEFAULT 0;
-- Sync from existing columns
UPDATE promo_codes SET type = discount_type WHERE type IS NULL AND discount_type IS NOT NULL;
UPDATE promo_codes SET value = discount_value WHERE value IS NULL AND discount_value IS NOT NULL;
UPDATE promo_codes SET times_used = used_count WHERE times_used = 0 AND used_count IS NOT NULL;

-- ============================================================
-- VERIFICATION
-- ============================================================
SELECT 'settings' AS tbl, count(*) FROM settings
UNION ALL SELECT 'categories', count(*) FROM categories
UNION ALL SELECT 'products', count(*) FROM products
UNION ALL SELECT 'product_images', count(*) FROM product_images
UNION ALL SELECT 'banners', count(*) FROM banners
UNION ALL SELECT 'instagram_posts', count(*) FROM instagram_posts
UNION ALL SELECT 'orders', count(*) FROM orders
UNION ALL SELECT 'order_items', count(*) FROM order_items
UNION ALL SELECT 'delivery_estimates', count(*) FROM delivery_estimates
UNION ALL SELECT 'promo_codes', count(*) FROM promo_codes;
