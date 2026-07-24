-- Fix RLS policies to allow product operations for admin/authenticated users
-- Also ensure product_images has proper policies

-- Enable RLS on product_images if not already enabled
ALTER TABLE public.product_images ENABLE ROW LEVEL SECURITY;

-- Drop existing policies on product_images
DROP POLICY IF EXISTS "public_product_images_select" ON public.product_images;
DROP POLICY IF EXISTS "public_product_images_insert" ON public.product_images;
DROP POLICY IF EXISTS "public_product_images_delete" ON public.product_images;

-- Create new policies for product_images
CREATE POLICY "public_product_images_select" ON public.product_images
  FOR SELECT
  USING (auth.role() IN ('anon', 'authenticated'));

CREATE POLICY "public_product_images_insert" ON public.product_images
  FOR INSERT
  WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "public_product_images_delete" ON public.product_images
  FOR DELETE
  USING (auth.role() = 'authenticated');

-- Update product policies to be more permissive for development
-- In production, you'd want stricter checks with admin role verification

-- Drop existing policies on products
DROP POLICY IF EXISTS "public_products_select" ON public.products;
DROP POLICY IF EXISTS "public_products_insert" ON public.products;
DROP POLICY IF EXISTS "public_products_update" ON public.products;

-- Create new policies - allow reads to everyone, writes only to authenticated
CREATE POLICY "public_products_select" ON public.products
  FOR SELECT
  USING (true);

CREATE POLICY "public_products_insert" ON public.products
  FOR INSERT
  WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "public_products_update" ON public.products
  FOR UPDATE
  USING (auth.role() = 'authenticated')
  WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "public_products_delete" ON public.products
  FOR DELETE
  USING (auth.role() = 'authenticated');

-- Ensure storage bucket 'products' has public read policy
-- (This is typically configured via Supabase dashboard but included for reference)
-- Storage policies are in the Supabase dashboard under Storage > Policies
