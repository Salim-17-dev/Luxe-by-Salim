-- Bella Luxe complete seed for Supabase SQL Editor
-- Safe to run repeatedly and compatible with the app schema used by the storefront/admin UI.

DO $$
BEGIN
  ALTER TABLE settings ADD COLUMN IF NOT EXISTS key TEXT;
  ALTER TABLE settings ADD COLUMN IF NOT EXISTS value TEXT;

  ALTER TABLE categories ADD COLUMN IF NOT EXISTS parent_id BIGINT REFERENCES categories(id) ON DELETE SET NULL;
  ALTER TABLE categories ADD COLUMN IF NOT EXISTS display_order INTEGER DEFAULT 0;

  ALTER TABLE products ADD COLUMN IF NOT EXISTS stock_quantity INTEGER DEFAULT 0;
  ALTER TABLE products ADD COLUMN IF NOT EXISTS compare_at_price NUMERIC(10,2);
  ALTER TABLE products ADD COLUMN IF NOT EXISTS is_trending BOOLEAN DEFAULT FALSE;
  ALTER TABLE products ADD COLUMN IF NOT EXISTS is_new_arrival BOOLEAN DEFAULT FALSE;
  ALTER TABLE products ADD COLUMN IF NOT EXISTS is_best_seller BOOLEAN DEFAULT FALSE;
  ALTER TABLE products ADD COLUMN IF NOT EXISTS view_count INTEGER DEFAULT 0;
  ALTER TABLE products ADD COLUMN IF NOT EXISTS low_stock_threshold INTEGER DEFAULT 5;
  ALTER TABLE products ADD COLUMN IF NOT EXISTS color TEXT;
  ALTER TABLE products ADD COLUMN IF NOT EXISTS labels JSONB DEFAULT '[]';

  ALTER TABLE product_images ADD COLUMN IF NOT EXISTS path TEXT;
  ALTER TABLE product_images ADD COLUMN IF NOT EXISTS display_order INTEGER DEFAULT 0;
  ALTER TABLE product_images ADD COLUMN IF NOT EXISTS is_primary BOOLEAN DEFAULT FALSE;

  ALTER TABLE banners ADD COLUMN IF NOT EXISTS image_path TEXT;
  ALTER TABLE banners ADD COLUMN IF NOT EXISTS link_url TEXT;
  ALTER TABLE banners ADD COLUMN IF NOT EXISTS display_order INTEGER DEFAULT 0;

  ALTER TABLE instagram_posts ADD COLUMN IF NOT EXISTS image_path TEXT;
  ALTER TABLE instagram_posts ADD COLUMN IF NOT EXISTS link_url TEXT;
  ALTER TABLE instagram_posts ADD COLUMN IF NOT EXISTS display_order INTEGER DEFAULT 0;

  ALTER TABLE delivery_estimates ADD COLUMN IF NOT EXISTS courier TEXT DEFAULT 'Standard';
  ALTER TABLE delivery_estimates ADD COLUMN IF NOT EXISTS min_hours INTEGER DEFAULT 24;
  ALTER TABLE delivery_estimates ADD COLUMN IF NOT EXISTS max_hours INTEGER DEFAULT 72;
  ALTER TABLE delivery_estimates ADD COLUMN IF NOT EXISTS display_order INTEGER DEFAULT 0;

  ALTER TABLE promo_codes ADD COLUMN IF NOT EXISTS type TEXT;
  ALTER TABLE promo_codes ADD COLUMN IF NOT EXISTS value NUMERIC(10,2);
  ALTER TABLE promo_codes ADD COLUMN IF NOT EXISTS min_order_amount NUMERIC(10,2) DEFAULT 0;
  ALTER TABLE promo_codes ADD COLUMN IF NOT EXISTS times_used INTEGER DEFAULT 0;

  UPDATE products
  SET stock_quantity = stock
  WHERE stock_quantity = 0 AND stock IS NOT NULL;

  UPDATE product_images
  SET path = image_url
  WHERE path IS NULL AND image_url IS NOT NULL;

  UPDATE product_images
  SET display_order = sort_order
  WHERE display_order = 0 AND sort_order IS NOT NULL;

  UPDATE banners
  SET image_path = image
  WHERE image_path IS NULL AND image IS NOT NULL;

  UPDATE banners
  SET display_order = sort_order
  WHERE display_order = 0 AND sort_order IS NOT NULL;

  UPDATE instagram_posts
  SET image_path = image
  WHERE image_path IS NULL AND image IS NOT NULL;

  UPDATE instagram_posts
  SET display_order = sort_order
  WHERE display_order = 0 AND sort_order IS NOT NULL;

  UPDATE delivery_estimates
  SET min_hours = estimated_days * 24
  WHERE min_hours IS NULL AND estimated_days IS NOT NULL;

  UPDATE delivery_estimates
  SET max_hours = (estimated_days + 1) * 24
  WHERE max_hours IS NULL AND estimated_days IS NOT NULL;

  UPDATE promo_codes
  SET type = discount_type
  WHERE type IS NULL AND discount_type IS NOT NULL;

  UPDATE promo_codes
  SET value = discount_value
  WHERE value IS NULL AND discount_value IS NOT NULL;

  UPDATE promo_codes
  SET times_used = used_count
  WHERE times_used = 0 AND used_count IS NOT NULL;
END $$;

INSERT INTO categories (id, name, slug, is_active, description, created_at)
SELECT (1000 + 1)::bigint, '{"fr":"Bijoux","ar":"مجوهرات"}'::jsonb, 'bijoux', TRUE, '{"fr":"Bijoux de luxe","ar":"مجوهرات فاخرة"}'::jsonb, NOW()
WHERE NOT EXISTS (SELECT 1 FROM categories WHERE slug = 'bijoux');

INSERT INTO categories (id, name, slug, is_active, description, created_at)
SELECT (1000 + 2)::bigint, '{"fr":"Colliers","ar":"قلائد"}'::jsonb, 'colliers', TRUE, NULL, NOW()
WHERE NOT EXISTS (SELECT 1 FROM categories WHERE slug = 'colliers');

INSERT INTO categories (id, name, slug, is_active, description, created_at)
SELECT (1000 + 3)::bigint, '{"fr":"Bracelets","ar":"أساور"}'::jsonb, 'bracelets', TRUE, NULL, NOW()
WHERE NOT EXISTS (SELECT 1 FROM categories WHERE slug = 'bracelets');

INSERT INTO categories (id, name, slug, is_active, description, created_at)
SELECT (1000 + 4)::bigint, '{"fr":"Boucles d''oreilles","ar":"أقراط"}'::jsonb, 'boucles-oreilles', TRUE, NULL, NOW()
WHERE NOT EXISTS (SELECT 1 FROM categories WHERE slug = 'boucles-oreilles');

INSERT INTO categories (id, name, slug, is_active, description, created_at)
SELECT (1000 + 5)::bigint, '{"fr":"Bagues","ar":"خواتم"}'::jsonb, 'bagues', TRUE, NULL, NOW()
WHERE NOT EXISTS (SELECT 1 FROM categories WHERE slug = 'bagues');

INSERT INTO categories (id, name, slug, is_active, description, created_at)
SELECT (1000 + 6)::bigint, '{"fr":"Sacs","ar":"حقائب"}'::jsonb, 'sacs', TRUE, '{"fr":"Sacs de luxe","ar":"حقائب فاخرة"}'::jsonb, NOW()
WHERE NOT EXISTS (SELECT 1 FROM categories WHERE slug = 'sacs');

INSERT INTO categories (id, name, slug, is_active, description, created_at)
SELECT (1000 + 7)::bigint, '{"fr":"Sacs à main","ar":"حقائب يد"}'::jsonb, 'sacs-a-main', TRUE, NULL, NOW()
WHERE NOT EXISTS (SELECT 1 FROM categories WHERE slug = 'sacs-a-main');

INSERT INTO categories (id, name, slug, is_active, description, created_at)
SELECT (1000 + 8)::bigint, '{"fr":"Sacs bandoulière","ar":"حقائب كروس"}'::jsonb, 'sacs-bandouliere', TRUE, NULL, NOW()
WHERE NOT EXISTS (SELECT 1 FROM categories WHERE slug = 'sacs-bandouliere');

INSERT INTO categories (id, name, slug, is_active, description, created_at)
SELECT (1000 + 9)::bigint, '{"fr":"Pochettes","ar":"حقائب صغيرة"}'::jsonb, 'pochettes', TRUE, NULL, NOW()
WHERE NOT EXISTS (SELECT 1 FROM categories WHERE slug = 'pochettes');

INSERT INTO categories (id, name, slug, is_active, description, created_at)
SELECT (1000 + 10)::bigint, '{"fr":"Lunettes","ar":"نظارات"}'::jsonb, 'lunettes', TRUE, '{"fr":"Lunettes de luxe","ar":"نظارات فاخرة"}'::jsonb, NOW()
WHERE NOT EXISTS (SELECT 1 FROM categories WHERE slug = 'lunettes');

INSERT INTO categories (id, name, slug, is_active, description, created_at)
SELECT (1000 + 11)::bigint, '{"fr":"Lunettes de soleil","ar":"نظارات شمسية"}'::jsonb, 'lunettes-de-soleil', TRUE, NULL, NOW()
WHERE NOT EXISTS (SELECT 1 FROM categories WHERE slug = 'lunettes-de-soleil');

INSERT INTO categories (id, name, slug, is_active, description, created_at)
SELECT (1000 + 12)::bigint, '{"fr":"Lunettes de vue","ar":"نظارات طبية"}'::jsonb, 'lunettes-de-vue', TRUE, NULL, NOW()
WHERE NOT EXISTS (SELECT 1 FROM categories WHERE slug = 'lunettes-de-vue');

INSERT INTO categories (id, name, slug, is_active, description, created_at)
SELECT (1000 + 13)::bigint, '{"fr":"Valises Cabine","ar":"حقائب السفر"}'::jsonb, 'valises-cabine', TRUE, '{"fr":"Valises de luxe","ar":"حقائب سفر فاخرة"}'::jsonb, NOW()
WHERE NOT EXISTS (SELECT 1 FROM categories WHERE slug = 'valises-cabine');

INSERT INTO settings (id, created_at, updated_at, key, value)
SELECT gen_random_uuid(), NOW(), NOW(), 'flat_shipping_rate', '30'
WHERE NOT EXISTS (SELECT 1 FROM settings WHERE key = 'flat_shipping_rate');

INSERT INTO settings (id, created_at, updated_at, key, value)
SELECT gen_random_uuid(), NOW(), NOW(), 'free_shipping_threshold', '500'
WHERE NOT EXISTS (SELECT 1 FROM settings WHERE key = 'free_shipping_threshold');

INSERT INTO settings (id, created_at, updated_at, key, value)
SELECT gen_random_uuid(), NOW(), NOW(), 'whatsapp_number', '212600000000'
WHERE NOT EXISTS (SELECT 1 FROM settings WHERE key = 'whatsapp_number');

INSERT INTO settings (id, created_at, updated_at, key, value)
SELECT gen_random_uuid(), NOW(), NOW(), 'instagram_url', 'https://www.instagram.com/bella_luxe6'
WHERE NOT EXISTS (SELECT 1 FROM settings WHERE key = 'instagram_url');

INSERT INTO delivery_estimates (id, city, is_active, estimated_days, created_at)
SELECT gen_random_uuid(), 'Casablanca', TRUE, 2, NOW()
WHERE NOT EXISTS (SELECT 1 FROM delivery_estimates WHERE city = 'Casablanca');

INSERT INTO delivery_estimates (id, city, is_active, estimated_days, created_at)
SELECT gen_random_uuid(), 'Rabat', TRUE, 3, NOW()
WHERE NOT EXISTS (SELECT 1 FROM delivery_estimates WHERE city = 'Rabat');

INSERT INTO delivery_estimates (id, city, is_active, estimated_days, created_at)
SELECT gen_random_uuid(), 'Marrakech', TRUE, 4, NOW()
WHERE NOT EXISTS (SELECT 1 FROM delivery_estimates WHERE city = 'Marrakech');

INSERT INTO delivery_estimates (id, city, is_active, estimated_days, created_at)
SELECT gen_random_uuid(), 'Tanger', TRUE, 3, NOW()
WHERE NOT EXISTS (SELECT 1 FROM delivery_estimates WHERE city = 'Tanger');

INSERT INTO delivery_estimates (id, city, is_active, estimated_days, created_at)
SELECT gen_random_uuid(), 'Fès', TRUE, 4, NOW()
WHERE NOT EXISTS (SELECT 1 FROM delivery_estimates WHERE city = 'Fès');

INSERT INTO promo_codes (id, code, discount_type, discount_value, usage_limit, used_count, is_active, expires_at, created_at)
SELECT gen_random_uuid(), 'BELLA10', 'percentage', 10, NULL, 5, TRUE, '2026-12-31T23:59:59Z', NOW()
WHERE NOT EXISTS (SELECT 1 FROM promo_codes WHERE code = 'BELLA10');

INSERT INTO promo_codes (id, code, discount_type, discount_value, usage_limit, used_count, is_active, expires_at, created_at)
SELECT gen_random_uuid(), 'BELLA20', 'percentage', 20, NULL, 3, TRUE, '2026-12-31T23:59:59Z', NOW()
WHERE NOT EXISTS (SELECT 1 FROM promo_codes WHERE code = 'BELLA20');

INSERT INTO promo_codes (id, code, discount_type, discount_value, usage_limit, used_count, is_active, expires_at, created_at)
SELECT gen_random_uuid(), 'WELCOME', 'percentage', 15, NULL, 2, TRUE, '2026-12-31T23:59:59Z', NOW()
WHERE NOT EXISTS (SELECT 1 FROM promo_codes WHERE code = 'WELCOME');

INSERT INTO promo_codes (id, code, discount_type, discount_value, usage_limit, used_count, is_active, expires_at, created_at)
SELECT gen_random_uuid(), 'LUXE50', 'fixed', 50, NULL, 1, TRUE, '2026-12-31T23:59:59Z', NOW()
WHERE NOT EXISTS (SELECT 1 FROM promo_codes WHERE code = 'LUXE50');

INSERT INTO promo_codes (id, code, discount_type, discount_value, usage_limit, used_count, is_active, expires_at, created_at)
SELECT gen_random_uuid(), 'VIP30', 'percentage', 30, 100, 12, TRUE, '2026-12-31T23:59:59Z', NOW()
WHERE NOT EXISTS (SELECT 1 FROM promo_codes WHERE code = 'VIP30');

INSERT INTO promo_codes (id, code, discount_type, discount_value, usage_limit, used_count, is_active, expires_at, created_at)
SELECT gen_random_uuid(), 'FREESHIP', 'fixed', 30, NULL, 4, TRUE, '2026-12-31T23:59:59Z', NOW()
WHERE NOT EXISTS (SELECT 1 FROM promo_codes WHERE code = 'FREESHIP');

INSERT INTO promo_codes (id, code, discount_type, discount_value, usage_limit, used_count, is_active, expires_at, created_at)
SELECT gen_random_uuid(), 'FIDELITE', 'percentage', 12, NULL, 7, TRUE, '2026-12-31T23:59:59Z', NOW()
WHERE NOT EXISTS (SELECT 1 FROM promo_codes WHERE code = 'FIDELITE');

INSERT INTO promo_codes (id, code, discount_type, discount_value, usage_limit, used_count, is_active, expires_at, created_at)
SELECT gen_random_uuid(), 'ETE25', 'percentage', 25, NULL, 3, TRUE, '2026-12-31T23:59:59Z', NOW()
WHERE NOT EXISTS (SELECT 1 FROM promo_codes WHERE code = 'ETE25');

INSERT INTO promo_codes (id, code, discount_type, discount_value, usage_limit, used_count, is_active, expires_at, created_at)
SELECT gen_random_uuid(), 'GOLD100', 'fixed', 100, NULL, 1, TRUE, '2026-12-31T23:59:59Z', NOW()
WHERE NOT EXISTS (SELECT 1 FROM promo_codes WHERE code = 'GOLD100');

INSERT INTO promo_codes (id, code, discount_type, discount_value, usage_limit, used_count, is_active, expires_at, created_at)
SELECT gen_random_uuid(), 'NEW10', 'percentage', 10, NULL, 0, TRUE, '2026-12-31T23:59:59Z', NOW()
WHERE NOT EXISTS (SELECT 1 FROM promo_codes WHERE code = 'NEW10');

INSERT INTO banners (id, title, subtitle, image, sort_order, is_active, created_at)
SELECT gen_random_uuid(), '{"fr":"Nouvelle Collection Été","ar":"مجموعة الصيف الجديدة"}'::jsonb, '{"fr":"Découvrez les pièces incontournables de la saison","ar":"اكتشفي القطع الأساسية للموسم"}'::jsonb, 'https://images.pexels.com/photos/2922673/pexels-photo-2922673.jpeg?auto=compress&cs=tinysrgb&w=1600', 1, TRUE, NOW()
WHERE NOT EXISTS (SELECT 1 FROM banners WHERE image = 'https://images.pexels.com/photos/2922673/pexels-photo-2922673.jpeg?auto=compress&cs=tinysrgb&w=1600');

INSERT INTO banners (id, title, subtitle, image, sort_order, is_active, created_at)
SELECT gen_random_uuid(), '{"fr":"Bijoux Dorés","ar":"مجوهرات ذهبية"}'::jsonb, '{"fr":"L élégance à son état pur","ar":"الأناقة في أنقى حالاتها"}'::jsonb, 'https://images.pexels.com/photos/1152077/pexels-photo-1152077.jpeg?auto=compress&cs=tinysrgb&w=1600', 2, TRUE, NOW()
WHERE NOT EXISTS (SELECT 1 FROM banners WHERE image = 'https://images.pexels.com/photos/1152077/pexels-photo-1152077.jpeg?auto=compress&cs=tinysrgb&w=1600');

INSERT INTO banners (id, title, subtitle, image, sort_order, is_active, created_at)
SELECT gen_random_uuid(), '{"fr":"Sacs Signature","ar":"حقائب مميزة"}'::jsonb, '{"fr":"Votre compagnon parfait","ar":"رفيقتك المثالية"}'::jsonb, 'https://images.pexels.com/photos/1458867/pexels-photo-1458867.jpeg?auto=compress&cs=tinysrgb&w=1600', 3, TRUE, NOW()
WHERE NOT EXISTS (SELECT 1 FROM banners WHERE image = 'https://images.pexels.com/photos/1458867/pexels-photo-1458867.jpeg?auto=compress&cs=tinysrgb&w=1600');

INSERT INTO banners (id, title, subtitle, image, sort_order, is_active, created_at)
SELECT gen_random_uuid(), '{"fr":"Lunettes Tendance","ar":"نظارات عصرية"}'::jsonb, '{"fr":"Pour sublimer chaque tenue","ar":"لإبراز كل إطلالة"}'::jsonb, 'https://images.pexels.com/photos/701877/pexels-photo-701877.jpeg?auto=compress&cs=tinysrgb&w=1600', 4, TRUE, NOW()
WHERE NOT EXISTS (SELECT 1 FROM banners WHERE image = 'https://images.pexels.com/photos/701877/pexels-photo-701877.jpeg?auto=compress&cs=tinysrgb&w=1600');

INSERT INTO banners (id, title, subtitle, image, sort_order, is_active, created_at)
SELECT gen_random_uuid(), '{"fr":"Valises de Luxe","ar":"حقائب سفر فاخرة"}'::jsonb, '{"fr":"Voyagez avec élégance","ar":"سافري بأناقة"}'::jsonb, 'https://images.pexels.com/photos/2127733/pexels-photo-2127733.jpeg?auto=compress&cs=tinysrgb&w=1600', 5, TRUE, NOW()
WHERE NOT EXISTS (SELECT 1 FROM banners WHERE image = 'https://images.pexels.com/photos/2127733/pexels-photo-2127733.jpeg?auto=compress&cs=tinysrgb&w=1600');

INSERT INTO banners (id, title, subtitle, image, sort_order, is_active, created_at)
SELECT gen_random_uuid(), '{"fr":"Soldes jusqu''à -30%","ar":"تخفيضات تصل إلى -30%"}'::jsonb, '{"fr":"Profitez des offres exclusives","ar":"استفد من العروض الحصرية"}'::jsonb, 'https://images.pexels.com/photos/2697787/pexels-photo-2697787.jpeg?auto=compress&cs=tinysrgb&w=1600', 6, TRUE, NOW()
WHERE NOT EXISTS (SELECT 1 FROM banners WHERE image = 'https://images.pexels.com/photos/2697787/pexels-photo-2697787.jpeg?auto=compress&cs=tinysrgb&w=1600');

INSERT INTO instagram_posts (id, image, sort_order, is_active, caption, created_at)
SELECT gen_random_uuid(), 'https://images.pexels.com/photos/1458867/pexels-photo-1458867.jpeg?auto=compress&cs=tinysrgb&w=600', 1, TRUE, 'Collection luxe', NOW()
WHERE NOT EXISTS (SELECT 1 FROM instagram_posts WHERE image = 'https://images.pexels.com/photos/1458867/pexels-photo-1458867.jpeg?auto=compress&cs=tinysrgb&w=600');

INSERT INTO instagram_posts (id, image, sort_order, is_active, caption, created_at)
SELECT gen_random_uuid(), 'https://images.pexels.com/photos/1152077/pexels-photo-1152077.jpeg?auto=compress&cs=tinysrgb&w=600', 2, TRUE, 'Sacs signature', NOW()
WHERE NOT EXISTS (SELECT 1 FROM instagram_posts WHERE image = 'https://images.pexels.com/photos/1152077/pexels-photo-1152077.jpeg?auto=compress&cs=tinysrgb&w=600');

INSERT INTO instagram_posts (id, image, sort_order, is_active, caption, created_at)
SELECT gen_random_uuid(), 'https://images.pexels.com/photos/2697787/pexels-photo-2697787.jpeg?auto=compress&cs=tinysrgb&w=600', 3, TRUE, 'Bijoux d''exception', NOW()
WHERE NOT EXISTS (SELECT 1 FROM instagram_posts WHERE image = 'https://images.pexels.com/photos/2697787/pexels-photo-2697787.jpeg?auto=compress&cs=tinysrgb&w=600');

INSERT INTO instagram_posts (id, image, sort_order, is_active, caption, created_at)
SELECT gen_random_uuid(), 'https://images.pexels.com/photos/701877/pexels-photo-701877.jpeg?auto=compress&cs=tinysrgb&w=600', 4, TRUE, 'Lunettes tendance', NOW()
WHERE NOT EXISTS (SELECT 1 FROM instagram_posts WHERE image = 'https://images.pexels.com/photos/701877/pexels-photo-701877.jpeg?auto=compress&cs=tinysrgb&w=600');

INSERT INTO instagram_posts (id, image, sort_order, is_active, caption, created_at)
SELECT gen_random_uuid(), 'https://images.pexels.com/photos/248077/pexels-photo-248077.jpeg?auto=compress&cs=tinysrgb&w=600', 5, TRUE, 'Bagues raffinées', NOW()
WHERE NOT EXISTS (SELECT 1 FROM instagram_posts WHERE image = 'https://images.pexels.com/photos/248077/pexels-photo-248077.jpeg?auto=compress&cs=tinysrgb&w=600');

INSERT INTO instagram_posts (id, image, sort_order, is_active, caption, created_at)
SELECT gen_random_uuid(), 'https://images.pexels.com/photos/1191531/pexels-photo-1191531.jpeg?auto=compress&cs=tinysrgb&w=600', 6, TRUE, 'Éclat de luxe', NOW()
WHERE NOT EXISTS (SELECT 1 FROM instagram_posts WHERE image = 'https://images.pexels.com/photos/1191531/pexels-photo-1191531.jpeg?auto=compress&cs=tinysrgb&w=600');

INSERT INTO instagram_posts (id, image, sort_order, is_active, caption, created_at)
SELECT gen_random_uuid(), 'https://images.pexels.com/photos/904350/pexels-photo-904350.jpeg?auto=compress&cs=tinysrgb&w=600', 7, TRUE, 'Pochette soirée', NOW()
WHERE NOT EXISTS (SELECT 1 FROM instagram_posts WHERE image = 'https://images.pexels.com/photos/904350/pexels-photo-904350.jpeg?auto=compress&cs=tinysrgb&w=600');

INSERT INTO instagram_posts (id, image, sort_order, is_active, caption, created_at)
SELECT gen_random_uuid(), 'https://images.pexels.com/photos/1362558/pexels-photo-1362558.jpeg?auto=compress&cs=tinysrgb&w=600', 8, TRUE, 'Lunettes de soleil', NOW()
WHERE NOT EXISTS (SELECT 1 FROM instagram_posts WHERE image = 'https://images.pexels.com/photos/1362558/pexels-photo-1362558.jpeg?auto=compress&cs=tinysrgb&w=600');

INSERT INTO instagram_posts (id, image, sort_order, is_active, caption, created_at)
SELECT gen_random_uuid(), 'https://images.pexels.com/photos/325153/pexels-photo-325153.jpeg?auto=compress&cs=tinysrgb&w=600', 9, TRUE, 'Collection femme', NOW()
WHERE NOT EXISTS (SELECT 1 FROM instagram_posts WHERE image = 'https://images.pexels.com/photos/325153/pexels-photo-325153.jpeg?auto=compress&cs=tinysrgb&w=600');

INSERT INTO instagram_posts (id, image, sort_order, is_active, caption, created_at)
SELECT gen_random_uuid(), 'https://images.pexels.com/photos/1616096/pexels-photo-1616096.jpeg?auto=compress&cs=tinysrgb&w=600', 10, TRUE, 'Bijoux sculptés', NOW()
WHERE NOT EXISTS (SELECT 1 FROM instagram_posts WHERE image = 'https://images.pexels.com/photos/1616096/pexels-photo-1616096.jpeg?auto=compress&cs=tinysrgb&w=600');

INSERT INTO instagram_posts (id, image, sort_order, is_active, caption, created_at)
SELECT gen_random_uuid(), 'https://images.pexels.com/photos/2905238/pexels-photo-2905238.jpeg?auto=compress&cs=tinysrgb&w=600', 11, TRUE, 'Élégance du soir', NOW()
WHERE NOT EXISTS (SELECT 1 FROM instagram_posts WHERE image = 'https://images.pexels.com/photos/2905238/pexels-photo-2905238.jpeg?auto=compress&cs=tinysrgb&w=600');

INSERT INTO instagram_posts (id, image, sort_order, is_active, caption, created_at)
SELECT gen_random_uuid(), 'https://images.pexels.com/photos/3266700/pexels-photo-3266700.jpeg?auto=compress&cs=tinysrgb&w=600', 12, TRUE, 'Saison premium', NOW()
WHERE NOT EXISTS (SELECT 1 FROM instagram_posts WHERE image = 'https://images.pexels.com/photos/3266700/pexels-photo-3266700.jpeg?auto=compress&cs=tinysrgb&w=600');

WITH category_map AS (
  SELECT id, slug FROM categories
),
series AS (
  SELECT
    gs AS n,
    CASE
      WHEN gs % 6 = 0 THEN 'valises-cabine'
      WHEN gs % 5 = 0 THEN 'lunettes-de-soleil'
      WHEN gs % 4 = 0 THEN 'sacs-a-main'
      WHEN gs % 3 = 0 THEN 'bagues'
      WHEN gs % 2 = 0 THEN 'bracelets'
      ELSE 'colliers'
    END AS category_slug,
    'Produit ' || gs AS name_fr,
    'منتج ' || gs AS name_ar,
    'produit-' || gs AS slug,
    80 + (gs % 20) * 15 AS price,
    CASE WHEN gs % 4 = 0 THEN 80 + (gs % 20) * 15 - 20 ELSE NULL END AS sale_price,
    (gs % 10) + 3 AS stock,
    gs % 5 = 0 AS is_featured,
    (gs % 7) + 1 AS offset_days
  FROM generate_series(1, 100) AS gs
)
INSERT INTO products (id, category_id, name, slug, description, price, sale_price, stock, is_featured, is_active, sku, created_at)
SELECT
  gen_random_uuid(),
  cm.id,
  jsonb_build_object('fr', s.name_fr, 'ar', s.name_ar),
  s.slug,
  jsonb_build_object('fr', 'Pièce élégante avec une finition raffinée.', 'ar', 'قطعة أنيقة مع تشطيب راق.'),
  s.price,
  s.sale_price,
  s.stock,
  s.is_featured,
  TRUE,
  'BL-' || lpad(s.n::text, 3, '0'),
  NOW() - ((s.offset_days || ' days')::interval)
FROM series AS s
JOIN category_map AS cm ON cm.slug = s.category_slug
WHERE NOT EXISTS (SELECT 1 FROM products p WHERE p.slug = s.slug);

WITH product_rows AS (
  SELECT id, slug
  FROM products
)
INSERT INTO product_images (id, product_id, image_url, sort_order, created_at)
SELECT
  gen_random_uuid(),
  pr.id,
  CASE
    WHEN pr.slug LIKE '%produit%' THEN 'https://images.pexels.com/photos/1458867/pexels-photo-1458867.jpeg?auto=compress&cs=tinysrgb&w=800'
    ELSE 'https://images.pexels.com/photos/1152077/pexels-photo-1152077.jpeg?auto=compress&cs=tinysrgb&w=800'
  END,
  0,
  NOW()
FROM product_rows AS pr
WHERE NOT EXISTS (
  SELECT 1 FROM product_images pi WHERE pi.product_id = pr.id
);

DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM information_schema.tables
    WHERE table_schema = 'auth' AND table_name = 'users'
  ) THEN
    INSERT INTO auth.users (
      id, instance_id, aud, role, email, encrypted_password, email_confirmed_at,
      created_at, updated_at, raw_app_meta_data, raw_user_meta_data, is_super_admin
    )
    SELECT
      gen_random_uuid(),
      '00000000-0000-0000-0000-000000000000',
      'authenticated',
      'authenticated',
      'admin@bella-luxe.com',
      crypt('BellaLuxe2026!', gen_salt('bf')),
      NOW(),
      NOW(),
      NOW(),
      '{"provider":"email","providers":["email"]}'::jsonb,
      '{"name":"Bella Luxe Admin"}'::jsonb,
      TRUE
    WHERE NOT EXISTS (SELECT 1 FROM auth.users WHERE email = 'admin@bella-luxe.com');
  END IF;
END $$;

SELECT 'seed.sql executed' AS status;
