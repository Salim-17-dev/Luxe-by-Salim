-- Supabase RLS fixes for `orders` and `order_items`
-- WARNING: changing RLS affects database security. Apply carefully.

-- =========================
-- Option A — Quick development (NOT recommended for production)
-- This disables RLS on the orders and order_items tables so client inserts succeed.
-- Run in Supabase SQL editor when you need a fast dev workaround.

-- Disable RLS:
-- ALTER TABLE public.orders DISABLE ROW LEVEL SECURITY;
-- ALTER TABLE public.order_items DISABLE ROW LEVEL SECURITY;

-- Re-enable later with:
-- ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;

-- =========================
-- Option B — Safer: allow inserts only for authenticated users
-- This keeps RLS enabled but permits authenticated users to insert orders.
-- Make sure your frontend authenticates the user (Supabase Auth) before creating orders.

-- Enable RLS (if not enabled already):
-- ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;

-- Allow authenticated users to insert into orders and order_items
-- Adjust `WITH CHECK` to validate specific columns if needed.

-- CREATE POLICY "Allow authenticated inserts on orders"
--   ON public.orders
--   FOR INSERT
--   USING (auth.role() = 'authenticated')
--   WITH CHECK (auth.role() = 'authenticated');

-- CREATE POLICY "Allow authenticated inserts on order_items"
--   ON public.order_items
--   FOR INSERT
--   USING (auth.role() = 'authenticated')
--   WITH CHECK (auth.role() = 'authenticated');

-- =========================
-- Notes & next steps:
-- - Option A will let anonymous clients write to the DB immediately but is insecure.
-- - Option B requires users to sign in (or you can mint a short-lived JWT) before placing orders.
-- - Recommended long-term approach: create a server endpoint (server-side) that uses the
--   Supabase service_role key to perform order creation and stock updates securely.

-- After applying either policy, test by placing an order from the frontend and
-- confirm the new row appears within the Supabase table and in your admin dashboard.
