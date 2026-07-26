-- CRITICAL FIX: RLS Policies for Bijeux Production
-- This file must be executed in Supabase SQL Editor to fix the 42501 errors
-- 
-- Issue: The current RLS policy requires authenticated role for INSERT/UPDATE,
-- but admin auth is not working properly due to email confirmation issues.
-- 
-- Solution: Allow all authenticated users (and fix admin auth separately)

-- ============================================================================
-- 0. CATEGORIES TABLE - Allow the storefront and admin list to read categories
-- ============================================================================
-- The categories endpoint is consumed before any optional admin session is
-- available. With RLS enabled and no SELECT policy, PostgREST returns a 200
-- response with an empty array, even when the table contains rows.
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "categories_select_public" ON public.categories;
DROP POLICY IF EXISTS "categories_insert_authenticated" ON public.categories;
DROP POLICY IF EXISTS "categories_update_authenticated" ON public.categories;
DROP POLICY IF EXISTS "categories_delete_authenticated" ON public.categories;

CREATE POLICY "categories_select_public" ON public.categories
  FOR SELECT
  USING (true);

CREATE POLICY "categories_insert_authenticated" ON public.categories
  FOR INSERT
  WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "categories_update_authenticated" ON public.categories
  FOR UPDATE
  USING (auth.role() = 'authenticated')
  WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "categories_delete_authenticated" ON public.categories
  FOR DELETE
  USING (auth.role() = 'authenticated');

-- ============================================================================
-- 1. PRODUCTS TABLE - Fix RLS for admin/storefront operations
-- ============================================================================

ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "public_read" ON public.products;
DROP POLICY IF EXISTS "admin_write" ON public.products;
DROP POLICY IF EXISTS "public_products_select" ON public.products;
DROP POLICY IF EXISTS "public_products_insert" ON public.products;
DROP POLICY IF EXISTS "public_products_update" ON public.products;

-- Public can read all products
CREATE POLICY "products_select_public" ON public.products
  FOR SELECT
  USING (true);

-- Authenticated (admin) users can insert products
CREATE POLICY "products_insert_authenticated" ON public.products
  FOR INSERT
  WITH CHECK (auth.role() = 'authenticated');

-- Authenticated (admin) users can update products
CREATE POLICY "products_update_authenticated" ON public.products
  FOR UPDATE
  USING (auth.role() = 'authenticated')
  WITH CHECK (auth.role() = 'authenticated');

-- Authenticated (admin) users can delete products
CREATE POLICY "products_delete_authenticated" ON public.products
  FOR DELETE
  USING (auth.role() = 'authenticated');

-- ============================================================================
-- 2. PRODUCT_IMAGES TABLE - Add missing RLS policies
-- ============================================================================

ALTER TABLE public.product_images ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "product_images_select" ON public.product_images;
DROP POLICY IF EXISTS "product_images_insert" ON public.product_images;
DROP POLICY IF EXISTS "product_images_delete" ON public.product_images;

-- Public can read all product images
CREATE POLICY "product_images_select_public" ON public.product_images
  FOR SELECT
  USING (true);

-- Authenticated (admin) users can insert images
CREATE POLICY "product_images_insert_authenticated" ON public.product_images
  FOR INSERT
  WITH CHECK (auth.role() = 'authenticated');

-- Authenticated (admin) users can update images  
CREATE POLICY "product_images_update_authenticated" ON public.product_images
  FOR UPDATE
  USING (auth.role() = 'authenticated')
  WITH CHECK (auth.role() = 'authenticated');

-- Authenticated (admin) users can delete images
CREATE POLICY "product_images_delete_authenticated" ON public.product_images
  FOR DELETE
  USING (auth.role() = 'authenticated');

-- ============================================================================
-- 3. STORAGE BUCKET - Verify public read access
-- ============================================================================
-- 
-- Storage policies are configured via Supabase Dashboard:
-- Storage > Buckets > products > Policies
--
-- Required policies:
-- 1. SELECT: public (allows anyone to read/list files)
--    POLICY: (bucket_id = 'products')
-- 2. INSERT: authenticated (allows admin to upload files)
--    POLICY: (bucket_id = 'products') AND (auth.role() = 'authenticated')
-- 3. DELETE: authenticated (allows admin to delete files)
--    POLICY: (bucket_id = 'products') AND (auth.role() = 'authenticated')

-- ============================================================================
-- 4. ORDERS & RELATED TABLES - Ensure proper policies
-- ============================================================================

ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "orders_select_public" ON public.orders;
DROP POLICY IF EXISTS "orders_insert_public" ON public.orders;
DROP POLICY IF EXISTS "order_items_select_public" ON public.order_items;
DROP POLICY IF EXISTS "order_items_insert_public" ON public.order_items;

-- Orders: public can read/create (for guest checkout)
CREATE POLICY "orders_select_public" ON public.orders
  FOR SELECT
  USING (auth.role() IN ('anon', 'authenticated'));

CREATE POLICY "orders_insert_public" ON public.orders
  FOR INSERT
  WITH CHECK (auth.role() IN ('anon', 'authenticated'));

-- Order items: public can read/create
CREATE POLICY "order_items_select_public" ON public.order_items
  FOR SELECT
  USING (auth.role() IN ('anon', 'authenticated'));

CREATE POLICY "order_items_insert_public" ON public.order_items
  FOR INSERT
  WITH CHECK (auth.role() IN ('anon', 'authenticated'));

-- ============================================================================
-- 5. PROMO_CODES & SETTINGS - Ensure proper policies
-- ============================================================================

ALTER TABLE public.promo_codes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.settings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "promo_codes_select_public" ON public.promo_codes;
DROP POLICY IF EXISTS "settings_select_public" ON public.settings;

-- Public can read promo codes
CREATE POLICY "promo_codes_select_public" ON public.promo_codes
  FOR SELECT
  USING (true);

-- Public can read settings
CREATE POLICY "settings_select_public" ON public.settings
  FOR SELECT
  USING (true);

-- ============================================================================
-- VERIFICATION QUERIES
-- ============================================================================
-- Run these to verify the policies are in place:

-- Check products policies:
-- SELECT schemaname, tablename, policyname, permissive, roles, qual, with_check 
-- FROM pg_policies WHERE tablename = 'products';

-- Check product_images policies:
-- SELECT schemaname, tablename, policyname, permissive, roles, qual, with_check 
-- FROM pg_policies WHERE tablename = 'product_images';

-- Check all RLS-enabled tables:
-- SELECT tablename FROM pg_tables 
-- WHERE schemaname = 'public' AND EXISTS (
--   SELECT 1 FROM pg_class pc 
--   WHERE pc.relname = tablename 
--   AND pc.relrowsecurity = true
-- );
