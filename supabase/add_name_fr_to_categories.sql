-- ============================================================================
-- Migration: Add name_fr column to categories table
-- Run this in Supabase SQL Editor
-- ============================================================================

-- 1. Add the name_fr column (nullable to avoid breaking existing rows)
ALTER TABLE public.categories
  ADD COLUMN IF NOT EXISTS name_fr TEXT;

-- 2. Optionally: copy name_ar values as default for existing categories
--    (you can update them manually in the dashboard afterwards)
UPDATE public.categories
  SET name_fr = name_ar
  WHERE name_fr IS NULL;

-- 3. (Optional) Add a NOT NULL constraint after filling the data
-- ALTER TABLE public.categories ALTER COLUMN name_fr SET NOT NULL;

-- Verify
SELECT id, name_ar, name_fr, slug FROM public.categories LIMIT 10;
