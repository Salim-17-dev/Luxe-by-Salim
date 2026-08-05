-- Supabase RLS policies for storefront orders and related reads/writes.
-- Apply this SQL in the Supabase SQL editor.

ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.promo_codes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.settings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "public_orders_select" ON public.orders;
CREATE POLICY "public_orders_select"
  ON public.orders
  FOR SELECT
  USING (auth.role() IN ('anon', 'authenticated'));

DROP POLICY IF EXISTS "public_orders_insert" ON public.orders;
CREATE POLICY "public_orders_insert"
  ON public.orders
  FOR INSERT
  WITH CHECK (auth.role() IN ('anon', 'authenticated'));

DROP POLICY IF EXISTS "public_orders_update" ON public.orders;
CREATE POLICY "public_orders_update"
  ON public.orders
  FOR UPDATE
  USING (auth.role() = 'authenticated')
  WITH CHECK (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "public_order_items_select" ON public.order_items;
CREATE POLICY "public_order_items_select"
  ON public.order_items
  FOR SELECT
  USING (auth.role() IN ('anon', 'authenticated'));

DROP POLICY IF EXISTS "public_order_items_insert" ON public.order_items;
CREATE POLICY "public_order_items_insert"
  ON public.order_items
  FOR INSERT
  WITH CHECK (auth.role() IN ('anon', 'authenticated'));

DROP POLICY IF EXISTS "public_products_select" ON public.products;
CREATE POLICY "public_products_select"
  ON public.products
  FOR SELECT
  USING (auth.role() IN ('anon', 'authenticated'));

DROP POLICY IF EXISTS "public_products_insert" ON public.products;
CREATE POLICY "public_products_insert"
  ON public.products
  FOR INSERT
  WITH CHECK (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "public_products_update" ON public.products;
CREATE POLICY "public_products_update"
  ON public.products
  FOR UPDATE
  USING (auth.role() IN ('anon', 'authenticated'))
  WITH CHECK (auth.role() IN ('anon', 'authenticated'));

DROP POLICY IF EXISTS "public_promo_codes_select" ON public.promo_codes;
CREATE POLICY "public_promo_codes_select"
  ON public.promo_codes
  FOR SELECT
  USING (auth.role() IN ('anon', 'authenticated'));

DROP POLICY IF EXISTS "public_promo_codes_update" ON public.promo_codes;
CREATE POLICY "public_promo_codes_update"
  ON public.promo_codes
  FOR UPDATE
  USING (auth.role() IN ('anon', 'authenticated'))
  WITH CHECK (auth.role() IN ('anon', 'authenticated'));

DROP POLICY IF EXISTS "public_settings_select" ON public.settings;
CREATE POLICY "public_settings_select"
  ON public.settings
  FOR SELECT
  USING (auth.role() IN ('anon', 'authenticated'));
