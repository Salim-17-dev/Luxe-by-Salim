# Services Report

## Scope
This report reviews the services layer under [frontend/src/services](frontend/src/services), including the direct Supabase wrappers and the WhatsApp helper module. The focus is on query correctness, duplicate logic, error handling, null safety, broken imports, unused exports, and potential infinite-loading behavior.

## Summary
The services layer is functional at a basic level, but it is highly defensive and inconsistent. Many functions silently fall back to demo data rather than surfacing real database problems, and several modules repeat similar normalization logic. This weakens reliability and makes the app harder to debug when Supabase data or schema assumptions change.

## 1. Wrong or fragile queries

### Issue 1 — Product queries rely on multiple schema assumptions
The product services in [frontend/src/services/supabase/products.js](frontend/src/services/supabase/products.js) use fields such as:
- stock_quantity, compare_at_price, is_trending, is_new_arrival, is_best_seller, low_stock_threshold, color, labels
- product_images columns such as display_order and is_primary
- categories.parent_id for subcategory filtering

The file explicitly comments that several of these columns may not exist yet and falls back to legacy names or demo data.

Impact:
- Queries can behave inconsistently depending on whether the migration was applied.
- Search and filtering may silently degrade instead of failing clearly.

### Issue 2 — Banner and Instagram queries use legacy column names
In [frontend/src/services/supabase/banners.js](frontend/src/services/supabase/banners.js) and [frontend/src/services/supabase/instagram.js](frontend/src/services/supabase/instagram.js), the code orders by sort_order and reads image/image fields, while the migration adds display_order and image_path.

Impact:
- These services may not reflect the intended schema if the migration was applied.
- Sorting and image rendering can be wrong or inconsistent.

### Issue 3 — Promo code queries mix several column naming conventions
In [frontend/src/services/supabase/promoCodes.js](frontend/src/services/supabase/promoCodes.js) and [frontend/src/services/supabase/orders.js](frontend/src/services/supabase/orders.js), promo code logic reads from both:
- discount_type / discount_value / used_count
- type / value / times_used

Impact:
- The promo flow is resilient only by accident, not by design.
- The behavior depends on whichever column naming convention is present in the database.

## 2. Duplicate logic across services

### Issue 4 — Repeated text normalization logic
Functions such as resolveText appear in multiple modules:
- [frontend/src/services/supabase/products.js](frontend/src/services/supabase/products.js)
- [frontend/src/services/supabase/categories.js](frontend/src/services/supabase/categories.js)
- [frontend/src/services/supabase/banners.js](frontend/src/services/supabase/banners.js)
- [frontend/src/services/supabase/promoCodes.js](frontend/src/services/supabase/promoCodes.js)
- [frontend/src/services/supabase/admin/adminBanners.js](frontend/src/services/supabase/admin/adminBanners.js)
- [frontend/src/services/supabase/admin/adminProducts.js](frontend/src/services/supabase/admin/adminProducts.js)

Impact:
- The same logic is duplicated across files.
- Any future change to text handling must be repeated in many places.

### Issue 5 — Repeated fallback-to-demo-data patterns
Many services use the same fallback pattern:
- if the query fails, return demo data
- if the data is empty, return demo data

This appears in:
- [frontend/src/services/supabase/products.js](frontend/src/services/supabase/products.js)
- [frontend/src/services/supabase/categories.js](frontend/src/services/supabase/categories.js)
- [frontend/src/services/supabase/banners.js](frontend/src/services/supabase/banners.js)
- [frontend/src/services/supabase/instagram.js](frontend/src/services/supabase/instagram.js)
- [frontend/src/services/supabase/settings.js](frontend/src/services/supabase/settings.js)
- [frontend/src/services/supabase/promoCodes.js](frontend/src/services/supabase/promoCodes.js)
- [frontend/src/services/supabase/admin/adminProducts.js](frontend/src/services/supabase/admin/adminProducts.js)
- [frontend/src/services/supabase/admin/adminBanners.js](frontend/src/services/supabase/admin/adminBanners.js)
- [frontend/src/services/supabase/admin/adminPromoCodes.js](frontend/src/services/supabase/admin/adminPromoCodes.js)

Impact:
- The app hides real integration failures.
- The user experience may appear to work while the backend is broken.

## 3. Error handling problems

### Issue 6 — Errors are often swallowed instead of being surfaced
For example:
- [frontend/src/services/supabase/products.js](frontend/src/services/supabase/products.js) logs a warning and returns demo products.
- [frontend/src/services/supabase/orders.js](frontend/src/services/supabase/orders.js) catches stock or promo update errors and only logs a warning.
- [frontend/src/services/supabase/admin/adminSettings.js](frontend/src/services/supabase/admin/adminSettings.js) logs a warning and still returns a partial fallback.

Impact:
- Failures in the database layer are not treated as first-class errors.
- This reduces observability and can produce inconsistent behavior.

### Issue 7 — The order creation flow is only partially transactional
In [frontend/src/services/supabase/orders.js](frontend/src/services/supabase/orders.js), the process inserts an order, inserts items, updates stock, and updates promo usage as separate steps.

Impact:
- If any later step fails, the database can be left in a partially updated state.
- This is a major reliability concern for checkout.

## 4. Missing null checks and unsafe access

### Issue 8 — Several modules assume that arrays and objects always exist
Examples:
- [frontend/src/services/supabase/whatsapp.js](frontend/src/services/supabase/whatsapp.js) uses order.items and order.discount_amount directly without a defensive guard.
- [frontend/src/services/supabase/products.js](frontend/src/services/supabase/products.js) assumes p.images exists and is an array.
- [frontend/src/services/supabase/orders.js](frontend/src/services/supabase/orders.js) assumes payload.items exists and is an array.

Impact:
- A partially shaped payload can trigger runtime exceptions.
- The UI may break when incomplete data is returned from Supabase.

### Issue 9 — Some services do not guard against empty or malformed values before formatting
Examples:
- [frontend/src/services/supabase/products.js](frontend/src/services/supabase/products.js) depends on string/object checks but does not ensure the shape of nested objects.
- [frontend/src/services/supabase/settings.js](frontend/src/services/supabase/settings.js) assumes rows can be read consistently from varying key names.

Impact:
- Normalization logic is brittle.
- Minor data shape changes can cause broken display values.

## 5. Broken imports and module coupling

### Issue 10 — The services layer imports from a path that may not be stable
The file [frontend/src/services/supabase/admin/adminAuth.js](frontend/src/services/supabase/admin/adminAuth.js) imports from [frontend/src/lib/supabaseClient.js](frontend/src/lib/supabaseClient.js) using a relative path that is valid but not especially robust if the folder structure changes.

Impact:
- This is not currently broken, but it shows that the services layer is tightly coupled to folder structure.

### Issue 11 — Certain admin modules depend on demo data and runtime-only behavior
[frontend/src/services/supabase/admin/adminProducts.js](frontend/src/services/supabase/admin/adminProducts.js) and [frontend/src/services/supabase/admin/adminBanners.js](frontend/src/services/supabase/admin/adminBanners.js) import demo data and switch to it on error.

Impact:
- The modules are less testable and less predictable because their behavior depends on local fallback data and environment assumptions.

## 6. Unused or low-value exports

### Issue 12 — Some exported functions appear to be unused or only partially used
Examples:
- [frontend/src/services/supabase/admin/adminCustomers.js](frontend/src/services/supabase/admin/adminCustomers.js) exports fetchAdminCustomer, but the current UI appears to use fetchAdminCustomers primarily.
- [frontend/src/services/supabase/admin/adminOrders.js](frontend/src/services/supabase/admin/adminOrders.js) contains helper functions such as buildOrderMeta that are not used in the active code path.
- [frontend/src/services/supabase/orders.js](frontend/src/services/supabase/orders.js) exports createOrder and createOrderRecord, but the rest of the app appears to rely on the same flow through a single entry point.

Impact:
- Unused helpers increase maintenance noise and make the services layer harder to read.

## 7. Infinite loading and UI blocking risks

### Issue 13 — Some services can leave the UI in a loading state without a clear failure path
The admin pages call service functions and then set state, but the services themselves often return an empty array or demo data rather than throwing an error.
Examples:
- [frontend/src/services/supabase/admin/adminContactMessages.js](frontend/src/services/supabase/admin/adminContactMessages.js)
- [frontend/src/services/supabase/admin/adminCustomers.js](frontend/src/services/supabase/admin/adminCustomers.js)
- [frontend/src/services/supabase/admin/adminPromoCodes.js](frontend/src/services/supabase/admin/adminPromoCodes.js)

Impact:
- The UI can appear to be loading indefinitely if callers do not handle empty or failed states explicitly.
- Loading indicators may not be reset correctly when the service silently returns fallback results.

## 8. Recommendations
1. Replace repeated normalization helpers with a shared utility module.
2. Stop using demo-data fallbacks as the default path for production errors.
3. Add consistent null checks and validation for payloads and nested data.
4. Standardize the schema naming convention for columns and use one source of truth for field mapping.
5. Make checkout/order writes transactional if possible.
6. Remove or consolidate unused exports and helpers.
7. Ensure callers handle empty, failed, or timeout states explicitly to avoid misleading loading states.
