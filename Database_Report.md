# Database Report

## Scope
This report reviews the Supabase database integration used by the project. It focuses on the schema assumptions, table usage, relations, foreign keys, missing columns, column-name mismatches, RLS policies, queries, and indexing.

## Summary
The current integration relies on a mix of SQL migration scripts, seed data, and frontend service modules that use many compatibility fallbacks. This makes the database layer fragile and likely to fail when the actual Supabase schema differs from the assumptions in the code.

## 1. Tables and schema coverage

### Issue 1 — No complete schema definition is present in the repository
- The repository contains only migration and seed scripts, not a full create-schema definition.
- The app code uses many tables that are referenced but not defined as part of a reproducible schema in the repo.
- Evidence:
  - [migration.sql](migration.sql)
  - [seed.sql](seed.sql)
  - [frontend/src/services/supabase/contact.js](frontend/src/services/supabase/contact.js)

### Impact
- The database cannot be recreated reliably from the repository alone.
- Developers must infer the schema from partial SQL plus frontend queries.

## 2. Missing columns and schema drift

### Issue 2 — The app uses several columns that are only added conditionally by migration scripts
The frontend expects columns such as:
- products: stock_quantity, compare_at_price, is_trending, is_new_arrival, is_best_seller, view_count, low_stock_threshold, color, labels
- product_images: path, display_order, is_primary
- banners: image_path, link_url, display_order
- instagram_posts: image_path, link_url, display_order
- orders: shipping_fee, discount_amount, promo_code, locale
- order_items: line_total
- promo_codes: type, value, min_order_amount, times_used

These are added in [migration.sql](migration.sql), but the rest of the app still uses a mix of old and new names.

### Impact
- The app is built around a moving schema and may break if the migration has not been applied or if the column names differ in production.

### Issue 3 — The code uses both old and new column names for the same concepts
This creates naming inconsistency across the integration layer.

Examples:
- Products use both stock and stock_quantity in [frontend/src/services/supabase/products.js](frontend/src/services/supabase/products.js) and [frontend/src/services/supabase/admin/adminProducts.js](frontend/src/services/supabase/admin/adminProducts.js).
- Product images use image_url and sort_order in several queries while the migration expects path and display_order.
- Banners and Instagram posts use image/image_url/sort_order while the migration adds image_path/display_order.
- Promo codes use discount_type/discount_value/used_count in some places and type/value/times_used in others.
- Settings use key/value but the code also falls back to name/val.

## 3. Wrong column names in queries

### Issue 4 — Product image ordering uses the wrong column name
- The code orders product image rows by sort_order in [frontend/src/services/supabase/products.js](frontend/src/services/supabase/products.js) and [frontend/src/services/supabase/admin/adminProducts.js](frontend/src/services/supabase/admin/adminProducts.js).
- The migration adds display_order instead.

### Impact
- Image ordering may not work correctly unless the old sort_order column is still present.

### Issue 5 — Banner and Instagram queries still use legacy column names
- [frontend/src/services/supabase/banners.js](frontend/src/services/supabase/banners.js) and [frontend/src/services/supabase/instagram.js](frontend/src/services/supabase/instagram.js) use sort_order and image/image_url fields.
- The migration adds display_order and image_path.

### Impact
- Banner and Instagram data may not load as intended if the schema is only using the migrated names.

### Issue 6 — Orders insert legacy columns while also writing newer columns
- [frontend/src/services/supabase/orders.js](frontend/src/services/supabase/orders.js) inserts shipping and discount alongside shipping_fee and discount_amount.
- The migration only adds shipping_fee and discount_amount.

### Impact
- Order creation can fail if the legacy columns do not exist in the actual Supabase schema.

## 4. Relations and foreign keys

### Issue 7 — Core foreign keys are not consistently defined in the repository SQL
The application logic clearly relies on relationships such as:
- products.category_id -> categories.id
- product_images.product_id -> products.id
- order_items.order_id -> orders.id
- order_items.product_id -> products.id

However, the migration file only defines a foreign key for categories.parent_id.

### Impact
- Referential integrity is not enforced for the most important business relations.
- Orphaned rows and inconsistent data are easier to create.

### Issue 8 — The app depends on nested relation queries without a clear relational schema contract
The service modules use nested selects such as:
- products with category and images
- orders with order_items

This works only if the underlying relations and column names are consistent.

### Impact
- The app is tightly coupled to a schema that is not explicitly modeled in the repository.

## 5. RLS and security gaps

### Issue 9 — RLS is enabled, but the policy file covers only a subset of tables used by the app
The policy file [supabase/orders_policy.sql](supabase/orders_policy.sql) enables RLS for orders, order_items, products, promo_codes, and settings, but the storefront also reads and writes data from:
- categories
- banners
- instagram_posts
- delivery_estimates
- contact_messages
- product_images

### Impact
- Public reads/writes against those tables will fail once RLS is enforced and no matching policies exist.

### Issue 10 — Contact messages do not have any visible policy coverage
- The app inserts into contact_messages in [frontend/src/services/supabase/contact.js](frontend/src/services/supabase/contact.js).
- No corresponding policy is defined in [supabase/orders_policy.sql](supabase/orders_policy.sql).

### Impact
- The contact form may fail in a production Supabase environment with RLS enabled.

### Issue 11 — The RLS policy file grants broad anonymous update access to products and promo codes
- Products and promo codes allow update operations for anonymous users.
- This is broader than needed for a storefront that mostly reads public products and promo codes.

### Impact
- The security model is looser than necessary and increases the risk of unwanted public updates.

## 6. Query issues and runtime behavior

### Issue 12 — Product search uses a text search on a likely JSONB column
- [frontend/src/services/supabase/products.js](frontend/src/services/supabase/products.js) and [frontend/src/services/supabase/admin/adminProducts.js](frontend/src/services/supabase/admin/adminProducts.js) use name.ilike in the query.
- The seed SQL inserts name as JSONB objects, not plain text.

### Impact
- Product search may fail or behave incorrectly because the column type and expected query pattern do not match.

### Issue 13 — The order creation flow is not atomic
The workflow in [frontend/src/services/supabase/orders.js](frontend/src/services/supabase/orders.js) performs several independent operations:
- insert the order
- insert order items
- update product stock
- update promo code usage

### Impact
- If one of the later steps fails, the database can end up in a partially updated state.

### Issue 14 — The code uses demo data fallbacks for most failures
Many services silently fall back to demo data when a query errors.
Examples:
- [frontend/src/services/supabase/products.js](frontend/src/services/supabase/products.js)
- [frontend/src/services/supabase/promoCodes.js](frontend/src/services/supabase/promoCodes.js)
- [frontend/src/services/supabase/settings.js](frontend/src/services/supabase/settings.js)

### Impact
- Real database integration problems are hidden instead of being surfaced and fixed.
- This makes production debugging harder.

## 7. Missing indexes

### Issue 15 — No indexes are defined for common lookup and filter columns
The repository SQL does not define indexes for frequent access patterns such as:
- products.category_id
- products.is_active
- products.slug
- products.created_at
- categories.slug
- categories.parent_id
- orders.status
- orders.created_at
- promo_codes.code
- promo_codes.is_active
- order_items.order_id
- product_images.product_id

### Impact
- Queries for lists, search, and relationship joins will slow down as the dataset grows.

## 8. Recommended next steps
1. Normalize the schema to a single, documented naming convention.
2. Add missing columns and make sure the SQL scripts and app queries use the same names.
3. Define foreign keys for core relationships.
4. Expand RLS to cover all public tables used by the storefront and admin flows.
5. Add indexes for frequently filtered and joined columns.
6. Replace demo-data fallbacks with explicit error handling so database issues are visible.
