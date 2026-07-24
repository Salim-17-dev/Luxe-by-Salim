# Architecture Report

## Scope
This report reviews the frontend architecture of the project by examining the folder structure, separation of concerns, component organization, hooks, state management, routing, reusability, and likely dead assets. No source files were modified.

## 1. Folder Structure

### Strengths
- The project has a clear separation between the root project files and the frontend application.
- The frontend source tree is organized in a mostly domain-oriented way:
  - [frontend/src/pages](frontend/src/pages) for route-level screens
  - [frontend/src/components](frontend/src/components) for UI composition
  - [frontend/src/features](frontend/src/features) for state stores
  - [frontend/src/hooks](frontend/src/hooks) for reusable hooks
  - [frontend/src/services](frontend/src/services) for API and integration logic
  - [frontend/src/lib](frontend/src/lib) for shared utilities and constants

### Problems
- The admin area is split between [frontend/src/pages/admin](frontend/src/pages/admin) and [frontend/src/components/admin](frontend/src/components/admin), which makes ownership less obvious as the feature grows.
- The component folders are broadly grouped by type (for example, layout, product, cart, home), but some of these groups are still large enough to become mixed-purpose containers over time.
- [frontend/src/assets](frontend/src/assets) exists but appears empty, which suggests leftover scaffolding rather than an active architectural need.

## 2. Separation of Concerns

### Strengths
- The project clearly separates pages, UI components, stores, hooks, services, and utilities.
- State is mostly handled in [frontend/src/features](frontend/src/features), while API access is abstracted in [frontend/src/services/supabase](frontend/src/services/supabase).
- Routing is centralized in [frontend/src/routes/router.jsx](frontend/src/routes/router.jsx), which is a good architectural decision.

### Problems
- Some page components still act as large orchestrators, composing many UI pieces directly rather than delegating behavior to feature-level modules.
- The admin pages appear to contain a substantial amount of screen-specific logic, which makes them harder to reuse and maintain.
- There is no clearly defined feature-based layer for richer business flows such as products, orders, promos, and settings beyond the current folder grouping.

## 3. Components

### Strengths
- The UI layer is well-structured around reusable primitives in [frontend/src/components/ui](frontend/src/components/ui).
- There is a good distinction between generic UI components and domain-specific ones such as those in [frontend/src/components/product](frontend/src/components/product) and [frontend/src/components/cart](frontend/src/components/cart).
- The use of small, focused components is a positive sign for maintainability.

### Problems
- Several pages import many specific components directly, which increases coupling and can make page files heavy and harder to follow.
- The admin layout in [frontend/src/components/admin/AdminLayout.jsx](frontend/src/components/admin/AdminLayout.jsx) mixes layout concerns, local UI state, and DOM-level behavior in one place.
- The current component structure is solid, but the admin experience may benefit from more feature-specific shell components to reduce duplication across CRUD-style screens.

## 4. Hooks

### Strengths
- The presence of a dedicated hooks directory is good, and the current hooks are reusable by design.
- Examples include [frontend/src/hooks/useDebouncedValue.js](frontend/src/hooks/useDebouncedValue.js), [frontend/src/hooks/useSeo.jsx](frontend/src/hooks/useSeo.jsx), and [frontend/src/hooks/useShippingSettings.js](frontend/src/hooks/useShippingSettings.js).

### Problems
- The hooks layer is still relatively small compared with the amount of page and store logic present.
- Some logic that could be extracted into hooks is still embedded directly inside components or pages.

## 5. Context and State Management

### Strengths
- Zustand is used appropriately for shared state such as cart, admin auth, favorites, and recently viewed items.
- The state stores are placed in [frontend/src/features](frontend/src/features), which is a sensible pattern.

### Problems
- The project uses a mix of Zustand stores and React context. Context is used only for admin UI state in [frontend/src/components/admin/AdminLayout.jsx](frontend/src/components/admin/AdminLayout.jsx), while the rest of the app uses stores.
- This mixed approach is not incorrect, but it can become inconsistent as the app scales.
- There is no larger, explicit architecture for shared feature state beyond the store-based slices currently used.

## 6. Routing

### Strengths
- Routing is centralized in [frontend/src/routes/router.jsx](frontend/src/routes/router.jsx), which is easy to follow.
- The storefront and admin routes are separated clearly.
- Lazy loading is used for route-level components, which is a good performance-oriented choice.
- The protected admin flow is handled by [frontend/src/routes/AdminGuard.jsx](frontend/src/routes/AdminGuard.jsx).

### Problems
- The router file contains a large number of admin routes in one place, which can become difficult to maintain over time.
- As the admin area grows, route modules may need to be split into feature-specific route files.

## 7. Reusability

### Strengths
- The project already demonstrates a reusable UI foundation through [frontend/src/components/ui](frontend/src/components/ui).
- Shared behavior is partially abstracted into the hooks and feature stores.

### Problems
- Reuse is somewhat uneven. The app has reusable primitives, but there is still notable duplication risk in admin forms and page-level compositions.
- Weaker feature boundaries mean that future changes may require touching multiple layers to update a single business behavior.

## 8. Dead Files and Dead Folders

### Likely dead or legacy assets
- [.history](.history) appears to contain backup or historical versions of files and is not part of the active application architecture.
- [frontend/src/assets](frontend/src/assets) is empty and does not appear to serve a runtime purpose.
- [structure.txt](structure.txt) is a generated file and is not part of the app architecture.

### Notes
- These items are not necessarily harmful, but they add maintenance noise and may confuse contributors.

## Recommendations

1. Keep the current domain-based structure, but define ownership more clearly.
   - Consider formalizing feature modules for products, orders, admin, and cart if the app continues to grow.

2. Reduce page-level orchestration.
   - Move more business logic and data-loading responsibilities out of page components and into feature hooks or service modules.

3. Keep context usage narrow.
   - Continue using Zustand for shared state and reserve React context for truly local UI concerns.

4. Split the admin routing layer.
   - Break the current admin route definitions into smaller route modules to make future maintenance easier.

5. Archive or remove legacy folders.
   - Exclude [.history](.history) from active development concerns and avoid keeping empty scaffolding folders like [frontend/src/assets](frontend/src/assets).

6. Add a simple architecture guide.
   - Document which folders are responsible for which concerns so that contributors follow the same structural conventions.

## Overall Assessment
The project has a solid architectural foundation for a React and Vite-based storefront. The strongest parts are the clear folder separation, centralized routing, reusable UI components, and state management through dedicated feature stores. The main architectural risks are growth in the admin area, too much page-level orchestration, and the presence of legacy artifacts that can make the structure feel less clean than it is.
