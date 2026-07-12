# Bella Accessories

*Elegance for Every Journey* - premium e-commerce site for a Moroccan women's fashion accessories store: bijoux, sacs, lunettes, and 20" cabin luggage. The storefront is bilingual French/Arabic with RTL support, guest checkout, WhatsApp order confirmation, and a full admin dashboard.

The Boutique page is the homepage at `/`. It centers on a premium product grid with filters for category, price, color, and availability, plus live search and sorting. A slide-out cart drawer, per-card Quick View modal, and floating WhatsApp button are available site-wide. Dedicated `/nouveautes` and `/promotions` pages showcase new arrivals and active promo codes.

## Stack

- Data and auth: Supabase PostgreSQL, Supabase Auth, Supabase Storage
- Frontend: React, Vite, Tailwind CSS v4, React Router, Zustand, i18next, Framer Motion

## Project Layout

```text
frontend/   React/Vite SPA for the storefront and admin dashboard
```

## Setup

### Prerequisites

- Node 20+
- npm
- Supabase project with the configured tables and storage buckets

### Frontend

```bash
cd frontend
npm install
npm run dev
```

The app uses the existing Supabase client in `frontend/src/lib/supabaseClient.js` and reads:

```text
VITE_SUPABASE_URL
VITE_SUPABASE_ANON_KEY
```

Visit `http://localhost:5173`. Admin dashboard: `http://localhost:5173/admin/connexion`.

## Architecture Notes

- Bilingual content: products, categories, and banners store translated fields as JSON objects such as `{"fr": "...", "ar": "..."}`.
- Guest checkout: cart and favorites are Zustand stores persisted to `localStorage`; checkout writes orders to Supabase and can open a WhatsApp deep link with order details.
- Admin auth: the dashboard uses Supabase Auth with persisted sessions and auth state sync.
- Images: product, banner, avatar, and Instagram media use the existing Supabase Storage buckets.
- RTL: `frontend/src/App.jsx` toggles `<html dir>` and `lang` on language change; layout uses Tailwind logical properties so it mirrors automatically.
- Cart drawer: `features/ui/uiStore.js` holds global `isCartOpen` state; adding an item opens `components/cart/CartDrawer.jsx`.

## Notes

- Product/category/banner images can be managed from the admin dashboard where upload controls exist.
- Web fonts are not loaded from external providers in this build; add them only if the deployment environment allows it.
- SEO meta tags are handled through `react-helmet-async`; the storefront is still a client-rendered SPA.
