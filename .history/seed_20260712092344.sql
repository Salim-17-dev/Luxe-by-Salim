-- Bella Luxe demo seed for Supabase SQL Editor
-- This script inserts the minimum demo data needed for the storefront and admin dashboard.

-- Categories
INSERT INTO categories (id, name, slug, is_active, description, created_at)
VALUES
  (gen_random_uuid(), '{"fr":"Bijoux","ar":"مجوهرات"}', 'bijoux', true, '{"fr":"Bijoux de luxe","ar":"مجوهرات فاخرة"}', now()),
  (gen_random_uuid(), '{"fr":"Colliers","ar":"قلائد"}', 'colliers', true, NULL, now()),
  (gen_random_uuid(), '{"fr":"Bracelets","ar":"أساور"}', 'bracelets', true, NULL, now()),
    (gen_random_uuid(), '{"fr":"Boucles d''oreilles","ar":"أقراط"}', 'boucles-oreilles', true, NULL, now())
  (gen_random_uuid(), '{"fr":"Bagues","ar":"خواتم"}', 'bagues', true, NULL, now()),
  (gen_random_uuid(), '{"fr":"Sacs","ar":"حقائب"}', 'sacs', true, '{"fr":"Sacs de luxe","ar":"حقائب فاخرة"}', now()),
  (gen_random_uuid(), '{"fr":"Sacs à main","ar":"حقائب يد"}', 'sacs-a-main', true, NULL, now()),
  (gen_random_uuid(), '{"fr":"Sacs bandoulière","ar":"حقائب كروس"}', 'sacs-bandouliere', true, NULL, now()),
  (gen_random_uuid(), '{"fr":"Pochettes","ar":"حقائب صغيرة"}', 'pochettes', true, NULL, now()),
  (gen_random_uuid(), '{"fr":"Lunettes","ar":"نظارات"}', 'lunettes', true, '{"fr":"Lunettes de luxe","ar":"نظارات فاخرة"}', now()),
  (gen_random_uuid(), '{"fr":"Lunettes de soleil","ar":"نظارات شمسية"}', 'lunettes-de-soleil', true, NULL, now()),
  (gen_random_uuid(), '{"fr":"Lunettes de vue","ar":"نظارات طبية"}', 'lunettes-de-vue', true, NULL, now()),
  (gen_random_uuid(), '{"fr":"Valises Cabine","ar":"حقائب السفر"}', 'valises-cabine', true, '{"fr":"Valises de luxe","ar":"حقائب سفر فاخرة"}', now());

-- Settings
INSERT INTO settings (id, created_at, updated_at, key, value)
VALUES
  (gen_random_uuid(), now(), now(), 'flat_shipping_rate', '30'),
  (gen_random_uuid(), now(), now(), 'free_shipping_threshold', '500'),
  (gen_random_uuid(), now(), now(), 'whatsapp_number', '212600000000'),
  (gen_random_uuid(), now(), now(), 'instagram_url', 'https://www.instagram.com/bella_luxe6');

-- Delivery estimates
INSERT INTO delivery_estimates (id, city, is_active, estimated_days, created_at)
VALUES
  (gen_random_uuid(), 'Casablanca', true, 2, now()),
  (gen_random_uuid(), 'Rabat', true, 3, now()),
  (gen_random_uuid(), 'Marrakech', true, 4, now()),
  (gen_random_uuid(), 'Tanger', true, 3, now()),
  (gen_random_uuid(), 'Fès', true, 4, now());

-- Promo codes
INSERT INTO promo_codes (id, code, discount_type, discount_value, usage_limit, used_count, is_active, expires_at, created_at)
VALUES
  (gen_random_uuid(), 'BELLA10', 'percentage', 10, NULL, 5, true, '2026-12-31T23:59:59Z', now()),
  (gen_random_uuid(), 'BELLA20', 'percentage', 20, NULL, 3, true, '2026-12-31T23:59:59Z', now()),
  (gen_random_uuid(), 'WELCOME', 'percentage', 15, NULL, 2, true, '2026-12-31T23:59:59Z', now()),
  (gen_random_uuid(), 'LUXE50', 'fixed', 50, NULL, 1, true, '2026-12-31T23:59:59Z', now());

-- Banners
INSERT INTO banners (id, title, subtitle, image, sort_order, is_active, created_at)
VALUES
  (gen_random_uuid(), '{"fr":"Nouvelle Collection Été","ar":"مجموعة الصيف الجديدة"}', '{"fr":"Découvrez les pièces incontournables de la saison","ar":"اكتشفي القطع الأساسية للموسم"}', 'https://images.pexels.com/photos/2922673/pexels-photo-2922673.jpeg?auto=compress&cs=tinysrgb&w=1600', 1, true, now()),
  (gen_random_uuid(), '{"fr":"Bijoux Dorés","ar":"مجوهرات ذهبية"}', '{"fr":"L élégance à son état pur","ar":"الأناقة في أنقى حالاتها"}', 'https://images.pexels.com/photos/1152077/pexels-photo-1152077.jpeg?auto=compress&cs=tinysrgb&w=1600', 2, true, now()),
  (gen_random_uuid(), '{"fr":"Sacs Signature","ar":"حقائب مميزة"}', '{"fr":"Votre compagnon parfait","ar":"رفيقتك المثالية"}', 'https://images.pexels.com/photos/1458867/pexels-photo-1458867.jpeg?auto=compress&cs=tinysrgb&w=1600', 3, true, now());

-- Instagram posts
INSERT INTO instagram_posts (id, image, sort_order, is_active, caption, created_at)
VALUES
  (gen_random_uuid(), 'https://images.pexels.com/photos/1458867/pexels-photo-1458867.jpeg?auto=compress&cs=tinysrgb&w=600', 1, true, 'Collection luxe', now()),
  (gen_random_uuid(), 'https://images.pexels.com/photos/1152077/pexels-photo-1152077.jpeg?auto=compress&cs=tinysrgb&w=600', 2, true, 'Sacs signature', now()),
  (gen_random_uuid(), 'https://images.pexels.com/photos/2697787/pexels-photo-2697787.jpeg?auto=compress&cs=tinysrgb&w=600', 3, true, 'Bijoux d exception', now()),
  (gen_random_uuid(), 'https://images.pexels.com/photos/701877/pexels-photo-701877.jpeg?auto=compress&cs=tinysrgb&w=600', 4, true, 'Lunettes tendance', now());

-- Products
WITH cats AS (
  SELECT id, slug FROM categories
)
INSERT INTO products (id, category_id, name, slug, description, price, sale_price, stock, is_featured, is_active, sku, created_at)
SELECT
  gen_random_uuid(),
  c.id,
  jsonb_build_object('fr', p.name_fr, 'ar', p.name_ar),
  p.slug,
  jsonb_build_object('fr', p.desc_fr, 'ar', p.desc_ar),
  p.price,
  CASE WHEN p.sale_price IS NOT NULL THEN p.sale_price ELSE NULL END,
  p.stock,
  p.is_featured,
  true,
  p.sku,
  now() - (p.offset_days || ' days')::interval
FROM (
  VALUES
    ('Collier Lune Dorée','قلادة القمر الذهبي','collier-lune-doree','Pièce incontournable de la collection.', 'قطعة لا غنى عنها في المجموعة.', 180, 150, 12, true, 'BL-CL-1001', 2),
    ('Collier Étoile Filante','قلادة النجمة','collier-etoile-filante','Création artisanale de haute qualité.', 'إبداع يدوي عالي الجودة.', 220, NULL, 8, false, 'BL-CL-1002', 5),
    ('Bracelet Jonc Doré','سوار ذهبي','bracelet-jonc-dore','Design élégant et raffiné.', 'تصميم أنيق ومتطور.', 140, 120, 15, true, 'BL-BR-1003', 7),
    ('Bracelet Cristal Swarovski','سوار كريستال سواروفسكي','bracelet-cristal-swarovski','Alliant modernité et tradition.', 'يجمع بين الحداثة والتقليد.', 260, 220, 6, true, 'BL-BR-1004', 9),
    ('Boucles Créoles Dorées','أقراط دائرية ذهبية','boucles-creoles-dorees','Finitions irréprochables.', 'تشطيبات لا تشوبها شائبة.', 95, NULL, 20, false, 'BL-BO-1005', 11),
    ('Boucles Pendantes Étoile','أقراط معلقة نجمة','boucles-pendantes-etoile','Design chic pour tous les jours.', 'تصميم عصري لكل يوم.', 115, 95, 11, true, 'BL-BO-1006', 13),
    ('Bague Solitaire Zircon','خاتم سوليتير زركون','bague-solitaire-zircon','Pure élégance et raffinement.', 'أناقة نقية وتفاصيل راقية.', 240, 200, 9, true, 'BL-BA-1007', 14),
    ('Bague Alliance Dorée','خاتم خطوبة ذهبي','bague-alliance-doree','Une pièce de caractère.', 'قطعة تتميز بالخصوصية.', 190, NULL, 10, false, 'BL-BA-1008', 16),
    ('Sac à Main Cuir Caramel','حقيبة يد جلد كراميل','sac-main-cuir-caramel','Un classique revisité.', 'كلاسيكية معاد تصورها.', 520, 450, 7, true, 'BL-SA-1009', 18),
    ('Sac Tote Luxe Noir','حقيبة توت فاخرة سوداء','sac-tote-luxe-noir','Élégance moderne au quotidien.', 'أناقة حديثة يومية.', 360, 300, 13, false, 'BL-SA-1010', 21),
    ('Sac Bandoulière Matelassé','حقيبة كروس مبطنة','sac-bandouliere-matelasse','Confort et style réunis.', 'الراحة والأناقة معاً.', 410, 350, 8, true, 'BL-SB-1011', 24),
    ('Pochette Soirée Dorée','حقيبة سهرة ذهبية','pochette-soiree-doree','Un accessoire de soirée remarquable.', 'إكسسوار ممتاز للمساء.', 230, 190, 6, true, 'BL-PO-1012', 27),
    ('Lunettes Aviateur Dorées','نظارات طيار ذهبية','lunettes-aviateur-dorees','Lunettes premium pour chaque moment.', 'نظارات فاخرة لكل لحظة.', 260, 220, 10, true, 'BL-LU-1013', 30),
    ('Lunettes Oversize Noir','نظارات كبيرة سوداء','lunettes-oversize-noir','Style coupé dans l air.', 'أسلوب عصري ومميز.', 180, NULL, 12, false, 'BL-LU-1014', 33),
    ('Valise Cabine Rose Gold','حقيبة كابين روز قولد','valise-cabine-rose-gold','Voyagez avec élégance.', 'سافري بأناقة.', 980, 850, 5, true, 'BL-VA-1015', 36),
    ('Valise Cabine Champagne','حقيبة كابين شامبانيا','valise-cabine-champagne','Collection premium de voyage.', 'مجموعة سفر فاخرة.', 1080, 900, 4, true, 'BL-VA-1016', 40),
    ('Set Collier Boucles Assorties','طقم قلادة وأقراط متناسقة','set-collier-boucles-assorties','Une combinaison parfaite.', 'مزيج مثالي.', 320, 280, 7, true, 'BL-CL-1017', 45),
    ('Bracelet Ancre Marine','سوار مرساة بحرية','bracelet-ancre-marine','Un détail marin de caractère.', 'تفصيل بحري مميز.', 110, NULL, 14, false, 'BL-BR-1018', 50),
    ('Sac Bowling Luxe','حقيبة بولينج فاخرة','sac-bowling-luxe','Style urbain et raffiné.', 'أسلوب حضري راق.', 430, 380, 9, true, 'BL-SA-1019', 55),
    ('Lunettes Pilot Chromé','نظارات طيار كروم','lunettes-pilot-chrome','Modèle tendance et premium.', 'موديل عصري وفاخر.', 220, 190, 8, true, 'BL-LU-1020', 60)
) AS p(name_fr, name_ar, slug, desc_fr, desc_ar, price, sale_price, stock, is_featured, sku, offset_days)
JOIN cats c ON c.slug = CASE
  WHEN p.slug IN ('collier-lune-doree','collier-etoile-filante','set-collier-boucles-assorties') THEN 'colliers'
  WHEN p.slug IN ('bracelet-jonc-dore','bracelet-cristal-swarovski','bracelet-ancre-marine') THEN 'bracelets'
  WHEN p.slug IN ('boucles-creoles-dorees','boucles-pendantes-etoile') THEN 'boucles-oreilles'
  WHEN p.slug IN ('bague-solitaire-zircon','bague-alliance-doree') THEN 'bagues'
  WHEN p.slug IN ('sac-main-cuir-caramel','sac-tote-luxe-noir','sac-bandouliere-matelasse','sac-bowling-luxe') THEN 'sacs-a-main'
  WHEN p.slug IN ('pochette-soiree-doree') THEN 'pochettes'
  WHEN p.slug IN ('lunettes-aviateur-dorees','lunettes-oversize-noir','lunettes-pilot-chrome') THEN 'lunettes-de-soleil'
  WHEN p.slug IN ('valise-cabine-rose-gold','valise-cabine-champagne') THEN 'valises-cabine'
END;

-- Product images
WITH prods AS (
  SELECT id, slug FROM products
)
INSERT INTO product_images (id, product_id, image_url, sort_order, created_at)
SELECT
  gen_random_uuid(),
  p.id,
  CASE
    WHEN p.slug LIKE '%collier%' THEN 'https://images.pexels.com/photos/1458867/pexels-photo-1458867.jpeg?auto=compress&cs=tinysrgb&w=800'
    WHEN p.slug LIKE '%bracelet%' THEN 'https://images.pexels.com/photos/2697787/pexels-photo-2697787.jpeg?auto=compress&cs=tinysrgb&w=800'
    WHEN p.slug LIKE '%boucles%' THEN 'https://images.pexels.com/photos/1191531/pexels-photo-1191531.jpeg?auto=compress&cs=tinysrgb&w=800'
    WHEN p.slug LIKE '%bague%' THEN 'https://images.pexels.com/photos/248077/pexels-photo-248077.jpeg?auto=compress&cs=tinysrgb&w=800'
    WHEN p.slug LIKE '%sac%' THEN 'https://images.pexels.com/photos/1152077/pexels-photo-1152077.jpeg?auto=compress&cs=tinysrgb&w=800'
    WHEN p.slug LIKE '%pochette%' THEN 'https://images.pexels.com/photos/904350/pexels-photo-904350.jpeg?auto=compress&cs=tinysrgb&w=800'
    WHEN p.slug LIKE '%lunettes%' THEN 'https://images.pexels.com/photos/701877/pexels-photo-701877.jpeg?auto=compress&cs=tinysrgb&w=800'
    ELSE 'https://images.pexels.com/photos/2127733/pexels-photo-2127733.jpeg?auto=compress&cs=tinysrgb&w=800'
  END,
  0,
  now()
FROM prods p;

-- Admin user
INSERT INTO auth.users (id, instance_id, aud, role, email, encrypted_password, email_confirmed_at, created_at, updated_at, raw_app_meta_data, raw_user_meta_data, is_super_admin)
VALUES (
  gen_random_uuid(),
  '00000000-0000-0000-0000-000000000000',
  'authenticated',
  'authenticated',
  'admin@bella-luxe.com',
  crypt('BellaLuxe2026!', gen_salt('bf')),
  now(),
  now(),
  now(),
  '{"provider":"email","providers":["email"]}',
  '{"name":"Bella Luxe Admin"}',
  true
)
ON CONFLICT (email) DO NOTHING;

SELECT 'seed.sql executed' AS status;
