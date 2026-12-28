# SpeakMe for MSMEs — Build Plan (Next.js Full-Stack + Local SQLite + Antigravity)

## Phase 1: Next.js & Local SQLite Setup
- [x] Initialize a **Next.js (App Router)** project with TypeScript, Tailwind CSS, and `output: 'standalone'` in `next.config.ts`.
- [x] Set up self-contained **SQLite** database (`src/lib/db.ts`) using Node's built-in `node:sqlite` (`DatabaseSync` in WAL mode) — zero external DB or auth dependencies.
- [x] Define storefront TypeScript schema (`src/types/storefront.ts`) and atomic unique slug generation (`createStoreWithUniqueSlug`, `suggestUniqueSlug`, `getStoreBySlug`, `listStores`, `updateStoreBySlug`).
- [x] Scaffold `.env.local` & `.env.example` (`GEMINI_API_KEY`, optional `GOOGLE_MAPS_API_KEY`, optional `SPEAKME_DB_PATH`).

## Phase 2: Core Voice Onboarding & Location Capture
- [x] Build mobile-first **Home / Voice Onboarding Page** (`src/app/page.tsx`):
  - Large animated microphone button ("Tap & Speak in your language").
  - Auto-detected language pill indicator.
  - Compact live transcript strip.
  - Real-time "Storefront Preview Card" that populates as the user speaks.
- [x] Add Next.js server route `POST /api/gemini/extract` to securely use **Gemini API** for voice/conversation + structured schema extraction to capture business name, category, landmark, phone, operations, and auto-expanded services in the user's detected language.
- [x] Trigger `navigator.geolocation.getCurrentPosition()` and call `POST /api/geocode` (Google Maps Geocoding API with automatic free OpenStreetMap Nominatim fallback) to populate `formattedAddress` and `googleMapsUrl`.

## Phase 3: 4 Templates, Atomic Unique Slug Engine & SSR Storefront
- [x] Build 4 distinct, responsive template components under `src/components/templates/`:
  - `KiranaFreshTemplate.tsx` (`kirana-fresh`)
  - `SalonLuxeTemplate.tsx` (`salon-luxe`)
  - `FoodWarmTemplate.tsx` (`food-warm`)
  - `ServiceProTemplate.tsx` (`service-pro`)
- [x] Build **Template Picker Step** (pre-filled with live shop data; supports tap selection & live slug check).
- [x] Implement **Publish & Unique Slug API Routes** backed by SQLite:
  - `POST /api/slugs/check` to slugify `business.name + area` and suggest an available slug.
  - `POST /api/stores` running an atomic SQLite `BEGIN IMMEDIATE` transaction guaranteeing zero slug collisions (auto-appending `-2`, `-3`, or a short hex suffix).
  - `GET /api/stores` & `PATCH /api/stores/[slug]` for listing and editing storefronts.
- [x] Build SSR public storefront route (`src/app/s/[slug]/page.tsx`) with dynamic SEO metadata (`generateMetadata`) and a **My Stores** page (`src/app/my-stores/page.tsx`) to view or switch templates for created shops.

## Phase 4: WhatsApp Sticker & QR Share Kit
- [x] Build `src/lib/whatsapp-sticker.ts` (`generateWhatsAppSticker(shopData)`) using HTML5 Canvas:
  - Render a vibrant `512 × 512 px` rounded badge containing the shop name, category icon, tagline/CTA, and mini URL slug/QR.
  - Export as `.webp` ensuring output size is `< 100 KB`.
- [x] Build the post-publish **Success & Share Screen** (`src/app/s/[slug]/share/page.tsx`):
  - Live link to `/s/[slug]` with "Open My Website" & "Copy Link" buttons.
  - **WhatsApp Sticker Preview** with "Download Sticker" and "Share to WhatsApp" (Web Share API).
  - Printable shop **QR Code** download button.
  - Optional 1-tap camera snap to attach a shopfront photo.

## Phase 5: End-to-End Testing & Deployment
- [x] Run end-to-end tests:
  - Onboard 3 sample businesses (Kirana, Salon, Tiffin Service) + Service Pro.
  - Verify atomic unique slug collision handling in SQLite (`scripts/e2e-verify.mjs` + live HTTP API probe).
  - Verify all 4 templates, `/`, `/create`, `/my-stores`, `/s/[slug]`, and `/s/[slug]/share` render with HTTP 200.
  - WhatsApp sticker engine (`src/lib/whatsapp-sticker.ts`) enforces `512×512` WebP and `< 100 KB`.
- [x] Add a multi-stage `Dockerfile` and `.dockerignore` for Next.js standalone output.
