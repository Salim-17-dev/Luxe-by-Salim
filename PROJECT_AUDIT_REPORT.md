# PROJECT AUDIT REPORT

## Scope
This audit is based on a read-only review of the repository contents, the frontend source tree, the Supabase client usage, the SQL migration/policy files, and a production build check.

Verification evidence:
- Frontend build command succeeded: `npm run build` in the frontend directory.
- The repository contains a large, active React/Vite frontend with Supabase-backed services and an admin area.

## 1. Architecture

### 1.1 Folder structure
The project is organized as a multi-part app with a Vite frontend and Supabase assets:
- Root: project config, SQL migration files, seed scripts, and Supabase SQL artifacts.
- Frontend: React/Vite app with routes, pages, components, stores, hooks, services, translations, and Supabase client integration.

### 1.2 Separation of concerns
The app is generally well-structured:
- Pages live under [frontend/src/pages](frontend/src/pages).
- Reusable UI pieces live under [frontend/src/components](frontend/src/components).
- State management is split into Zustand stores under [frontend/src/features](frontend/src/features).
- Data access is centralized in [frontend/src/services/supabase](frontend/src/services/supabase).
- Routing is isolated in [frontend/src/routes/router.jsx](frontend/src/routes/router.jsx).

### 1.3 Components
Strengths:
- Reusable UI primitives exist for buttons, inputs, modals, cards, etc.
- Shared layout and product components are present.
- Admin UI is separated from storefront UI.

Weaknesses:
- There is some component duplication and repeated UI patterns across admin pages.
- Several admin pages rely on large inline markup instead of smaller presentational components.

### 1.4 Services
The service layer is the highest-risk area:
- Supabase access is centralized, which is good.
- However, many services contain schema compatibility shims and fallback logic that effectively hide real data issues.

### 1.5 Hooks
Hooks are used cleanly for:
- shipping settings
- debounced search
- SEO

### 1.6 Context
There is no React Context API usage in the current codebase; Zustand is used instead. This is acceptable but should be noted as a deliberate architecture choice.

### 1.7 Routing
Routing is clear and modern:
- Storefront routes and admin routes are separated.
- Lazy loading is used via `React.lazy`.
- Admin access is guarded by [frontend/src/routes/AdminGuard.jsx](frontend/src/routes/AdminGuard.jsx).

### 1.8 Reusability
Moderate to good reuse of UI components and shared services.

### 1.9 Dead folders/files
Notable maintenance concerns:
- The repository contains a large [.history](.history) directory with many timestamped backups of source files.
- Several files in [frontend/src](frontend/src) include historical suffixes such as `*_202607...` and appear to be previous revisions.
- These are not referenced by the active app and increase maintenance overhead.

## 2. Database Schema

### 2.1 Schema compatibility findings
The migration file [migration.sql](migration.sql) shows that the project was adapted to a schema that is not fully aligned with the current frontend expectations. The frontend code actively handles several column naming differences.

### 2.2 Missing columns / schema drift
The code expects or falls back to columns that may not exist in the live Supabase schema, including:
- `products.stock_quantity`
- `products.compare_at_price`
- `products.is_trending`
- `products.is_new_arrival`
- `products.is_best_seller`
- `products.view_count`
- `products.low_stock_threshold`
- `products.color`
- `products.labels`
- `product_images.display_order`
- `product_images.is_primary`
- `banners.image_path`
- `banners.link_url`
- `banners.display_order`
- `orders.shipping_fee`
- `orders.discount_amount`
- `orders.promo_code`
- `orders.locale`
- `order_items.line_total`
- `promo_codes.type`
- `promo_codes.value`
- `promo_codes.min_order_amount`
- `promo_codes.times_used`
- `settings.key` / `settings.value`
- `contact_messages.is_read`

### 2.3 Unused or legacy columns
The code still uses old/legacy fallback logic for several columns such as:
- `stock` versus `stock_quantity`
- `sale_price` versus `compare_at_price`
- `sort_order` versus `display_order`
- `image` versus `image_path`
- `discount_type` / `discount_value` versus `type` / `value`
- `shipping` / `discount` versus `shipping_fee` / `discount_amount`

This implies the schema is in transition and the app is compensating rather than using one canonical model.

### 2.4 Wrong relations / query mismatches
One notable mismatch is the use of `sort_order` on a foreign table relation in product image queries while the migration introduces `display_order`. This can cause ordering problems if the live schema is not updated consistently.

### 2.5 RLS problems
The Supabase policy file [supabase/orders_policy.sql](supabase/orders_policy.sql) is a major security concern. It grants public access for:
- inserting and selecting orders and order items
- selecting and updating products
- selecting and updating promo codes
- selecting settings

This is too permissive for a storefront that should not allow anonymous users to mutate product and promo data.

### 2.6 Queries using columns that may not exist
Examples include:
- Updates to `stock_quantity` and `view_count`
- Queries that assume `display_order`, `image_path`, `link_url`, `is_read`, and `times_used` exist
- Filters on `is_active`, `is_featured`, `is_trending`, and `is_new_arrival` that are not consistently present in the schema

## 3. Services

### 3.1 Service-level issues
The service layer contains several risk patterns:
- Heavy use of demo data fallbacks in [frontend/src/services/supabase/products.js](frontend/src/services/supabase/products.js), [frontend/src/services/supabase/admin/adminProducts.js](frontend/src/services/supabase/admin/adminProducts.js), [frontend/src/services/supabase/admin/adminBanners.js](frontend/src/services/supabase/admin/adminBanners.js), and related files.
- Silent fallback behavior can mask database issues and cause the UI to display incorrect or fake data.
- Error handling is inconsistent: some services throw, some log warnings, some fall back to demo content.

### 3.2 Specific service findings
- [frontend/src/services/supabase/orders.js](frontend/src/services/supabase/orders.js):
  - Validates stock and creates orders, but stock updates and promo usage updates are attempted best-effort and are not transactional.
  - Public order creation is coupled to write access on products and promo codes.
  - The code uses both old and new column names and may break if the schema is not fully migrated.

- [frontend/src/services/supabase/admin/adminProducts.js](frontend/src/services/supabase/admin/adminProducts.js):
  - Uses `stock` while the app also expects `stock_quantity`.
  - Upload logic writes image URLs to `product_images` using `sort_order` and may not align with the migration’s `display_order`/`path` model.

- [frontend/src/services/supabase/admin/adminOrders.js](frontend/src/services/supabase/admin/adminOrders.js):
  - Orders are normalized in the client, which is reasonable, but the underlying data model is fragile.

- [frontend/src/services/supabase/admin/adminSettings.js](frontend/src/services/supabase/admin/adminSettings.js):
  - Silently swallows errors and returns defaults, which can make settings appear to save while actually failing.

- [frontend/src/services/supabase/admin/adminAuth.js](frontend/src/services/supabase/admin/adminAuth.js):
  - Admin auth is simple and uses Supabase Auth directly, but there is no role check beyond login success.

## 4. Frontend Pages

### 4.1 Page-level review
The storefront pages are present and generally well built. The main concerns are data-source reliability and inconsistent fallback behavior.

### 4.2 Loading / empty / error states
- Good: [frontend/src/components/product/ProductGrid.jsx](frontend/src/components/product/ProductGrid.jsx) has loading and empty states.
- Good: [frontend/src/pages/Cart.jsx](frontend/src/pages/Cart.jsx) has an empty cart view.
- Good: [frontend/src/pages/Checkout.jsx](frontend/src/pages/Checkout.jsx) has form error states.
- Weak: many admin pages do not provide robust error states and rely on empty or demo data instead.

### 4.3 Responsiveness
The layout is modern and mostly responsive. The admin pages are usable on larger screens but could be improved for smaller devices.

### 4.4 Performance
Potential performance issues:
- [frontend/src/pages/Shop.jsx](frontend/src/pages/Shop.jsx) performs multiple product fetches for featured/trending/new-arrival/best-seller collections while also loading the main grid.
- The site uses many dynamic imports but still loads a large Supabase client bundle.

## 5. Admin Dashboard

### 5.1 Admin pages present
The admin experience includes pages for:
- Dashboard
- Products
- Categories
- Orders
- Customers
- Promo codes
- Banners
- Settings
- Contact messages

### 5.2 Admin audit summary
The admin UI is present and visually consistent, but the underlying services depend heavily on schema compatibility assumptions and fallback data.

### 5.3 Admin page status
- Dashboard: Warning
- Products: Warning
- Categories: Warning
- Orders: Warning
- Customers: Warning
- Promo codes: Warning
- Banners: Warning
- Settings: Warning
- Contact messages: Warning

## 6. Orders

### 6.1 Order flow review
The order flow is implemented in [frontend/src/pages/Checkout.jsx](frontend/src/pages/Checkout.jsx) and [frontend/src/services/supabase/orders.js](frontend/src/services/supabase/orders.js).

### 6.2 Findings
- Order creation inserts into `orders` and `order_items` and then attempts stock updates.
- Stock updates are not guaranteed to succeed and are not part of a transaction.
- Promo-code usage increments are best-effort and can fail silently.
- The order flow depends on old/new column compatibility and is vulnerable to schema drift.
- The public RLS policy allows anonymous inserts into orders, which is a security concern.

### 6.3 Order-related risk level
High.

## 7. Authentication

### 7.1 Admin auth
The admin auth flow is simple and uses Supabase Auth. The client-side guard exists and works at the route level.

### 7.2 Security issues
Critical issues:
- The RLS policy allows anonymous users to create and read orders and order items.
- The RLS policy allows anonymous users to update products and promo codes.
- The admin route guard is client-side only; it is not sufficient as a security boundary.
- There is no visible role-based access control beyond login success.

## 8. Performance

### 8.1 Findings
- There are multiple product fetches on the shop page.
- The app bundles a large Supabase SDK and demo data into the main chunk.
- Some pages trigger multiple sequential network requests and then display loading states.
- The build is successful, but the runtime can still feel heavy due to bundle size and redundant requests.

### 8.2 Risk areas
- Unnecessary duplicate requests on home/shop pages
- Large bundle contribution from the Supabase client and page chunks
- Potentially expensive admin queries with no pagination or server-side filtering in some places

## 9. UI / UX

### 9.1 Observed strengths
- The storefront is polished and modern.
- The admin dashboard uses a consistent visual system.
- The checkout screen is well-designed.

### 9.2 Observed issues
- Admin pages are visually strong but inconsistent in how they handle empty/error/loading states.
- Some forms rely on inline style and custom styling instead of a more unified design system.
- Mobile experience is likely acceptable but not fully stress-tested from the code inspection alone.
- Accessibility could be improved with stronger form labels, role attributes, and error semantics.

## 10. Workflow Checklist

| Workflow | Status | Notes |
|---|---|---|
| Home | ✅ Working | Present and routed correctly; depends on product data availability |
| Boutique | ⚠ Warning | Product collection loading is split across multiple requests |
| Categories | ⚠ Warning | Category tree depends on schema fields like `parent_id`/`display_order` |
| Product Details | ⚠ Warning | Works structurally but depends on product schema and image data |
| New Arrivals | ⚠ Warning | Depends on product filtering and schema compatibility |
| Promotions | ⚠ Warning | Depends on promo data and schema compatibility |
| Cart | ⚠ Warning | Basic flow present; promo handling is not robust |
| Checkout | ⚠ Warning | Order creation and stock updates are fragile |
| Orders | ⚠ Warning | Admin order pages render but depend on unstable data normalization |
| Admin Dashboard | ⚠ Warning | Present, but data service is fragile |
| Admin Products | ⚠ Warning | CRUD should work only when schema and storage buckets align |
| Admin Categories | ⚠ Warning | Category mutations depend on the current schema |
| Admin Orders | ⚠ Warning | Data and status updates depend on the `orders` schema |
| Admin Customers | ⚠ Warning | Customer list is derived from orders only |
| Admin Promo Codes | ⚠ Warning | Promo CRUD depends on schema and RLS |
| Admin Settings | ⚠ Warning | Settings persistence can silently fail |

## Prioritized Bug List

### Critical
1. Public Supabase RLS policies allow anonymous users to create/update store data.
   - Impact: severe security exposure.
   - Effort: Medium.

2. Orders can be created while stock and promo updates fail silently.
   - Impact: inventory and promo correctness can drift.
   - Effort: Medium.

3. Admin routes rely on client-side auth only.
   - Impact: insufficient access control.
   - Effort: Medium.

### High
4. Frontend services rely heavily on schema compatibility shims and demo data fallbacks.
   - Impact: production data may appear broken or fake.
   - Effort: Medium.

5. Product and promo schema differences are handled inconsistently across services.
   - Impact: feature failures when columns are missing.
   - Effort: Medium.

6. Settings updates can silently fail without surfacing a clear error to the admin user.
   - Impact: broken store configuration.
   - Effort: Low.

7. Admin pages depend on demo data fallback when the database is unavailable or misconfigured.
   - Impact: content may appear incorrect and hide underlying failures.
   - Effort: Low.

### Medium
8. Multiple product requests on the shop page increase load and duplicate network work.
   - Impact: slower storefront experience.
   - Effort: Low.

9. The repository contains many legacy backup files and .history content that bloat the project.
   - Impact: maintenance and confusion.
   - Effort: Low.

10. Some admin pages have weaker empty/error handling than storefront pages.
   - Impact: poor admin experience during failures.
   - Effort: Low.

11. Image and ordering fields are handled with multiple naming conventions.
   - Impact: broken banners, product images, and ordering.
   - Effort: Medium.

12. The app uses both new and legacy column names for orders and promo codes.
   - Impact: unpredictable behavior as the schema evolves.
   - Effort: Medium.

### Low
13. Accessibility can be strengthened in several forms and admin controls.
   - Impact: usability and compliance.
   - Effort: Medium.

14. Component reuse could be improved in the admin UI.
   - Impact: maintainability.
   - Effort: Medium.

15. The large Supabase bundle contributes to a heavier frontend footprint.
   - Impact: performance and load time.
   - Effort: Medium.

## Final Assessment
The project is structurally solid and the build succeeds, but the data layer and security posture are the main weaknesses. The app has a strong UI foundation, but it is currently too dependent on compatibility logic and fallback data to be considered production-safe without tightening the Supabase schema, policies, and service behavior.
