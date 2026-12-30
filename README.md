# SpeakMe

**Talk about your shop. Get a live website in 1 minute.**

SpeakMe is a zero-form, voice-first digital storefront builder designed for Indian MSME micro-businesses (kirana stores, salons, tiffin centers, tailors, and local repair shops). Instead of filling out long English forms, a shop owner taps once, speaks in their mother tongue, picks from 4 clean designs, and publishes a mobile-friendly storefront with a custom WhatsApp Sticker and printable Counter QR poster.

**Live Demo:** https://speakme-729433246453.asia-south1.run.app

---

## Key Features

- **Voice-First Onboarding (`/create`):** Tap once and speak in Hindi, Telugu, Tamil, Kannada, Marathi, Bengali, Gujarati, Malayalam, or English. Powered by **Gemini (`gemini-3.5-flash-lite`)** (`POST /api/gemini/extract`) with structured JSON extraction, strict native-script replies, and a language selector to lock your preferred language.
- **Native Indian-Language Voice Replies (`/api/tts`):** Speaks responses back clearly in native Telugu, Hindi, Tamil, Kannada, Marathi, Bengali, Gujarati, Malayalam, and English at natural conversational speed.
- **Auto-Expanded Services & Pricing:** Saying a shop type (like "kirana", "ladies salon", or "tiffin") automatically generates relevant services, descriptions, and starting `₹` prices.
- **Live Website Translation:** Translate the landing page live into 9 Indian languages via `POST /api/gemini/translate` with server + browser caching.
- **Live Location Capture:** One-tap browser GPS reverse-geocoded via **Google Maps Geocoding API** (`POST /api/geocode`) with an automatic free OpenStreetMap Nominatim fallback.
- **4 Indian MSME Storefront Designs (`/s/[slug]`):**
  1. **Kirana Fresh (`kirana-fresh`):** Product grid, Home Delivery & UPI badges, Order on WhatsApp CTA.
  2. **Salon Luxe (`salon-luxe`):** Service price menu with Book on WhatsApp CTA.
  3. **Food Warm (`food-warm`):** Menu cards with highlighted kitchen hours and Order Fresh CTA.
  4. **Service Pro (`service-pro`):** Service quote rows with pinned Call Now & Get Directions bottom bar.
- **Zero-Dependency Persistent SQLite Database:** Uses Node's built-in `node:sqlite` (`DatabaseSync` in `WAL` mode locally, `DELETE` mode in production for Cloud Storage FUSE compatibility) with atomic `BEGIN IMMEDIATE` transactions guaranteeing unique URL slugs (`-2`, `-3`, or hex suffix on collision).
- **WhatsApp Sticker & Counter QR Kit (`/s/[slug]/share`):**
  - Client-side HTML5 Canvas generator producing WhatsApp-compliant **`512×512` WebP stickers strictly `< 100 KB`** with one-tap download and Web Share API support.
  - Printable **`800×1000` PNG Counter QR Poster** for shop counters.
  - Optional 1-tap camera/upload shopfront photo.
- **My Shops Dashboard (`/my-stores`):** Search shops, filter by design, switch themes in one click, copy links, and re-download stickers or QR posters.

---

## Tech Stack

- **Framework:** Next.js 16 (App Router, Turbopack, Partial Prerendering, `output: "standalone"`)
- **Language & Styling:** TypeScript, Tailwind CSS v4, Manrope & JetBrains Mono (Google Fonts)
- **AI, Voice & Translation:** Gemini API (`gemini-3.5-flash-lite`) + server-side native Indian-language TTS (`/api/tts`)
- **Location:** Browser Geolocation + Google Maps Geocoding API (Nominatim fallback)
- **Database:** Built-in `node:sqlite` persisted on a Google Cloud Storage FUSE volume in production
- **QR & Sticker Engine:** `qrcode` + HTML5 Canvas to WebP / PNG
- **Deployment:** Multi-stage Docker container on Google Cloud Run (`asia-south1`, Gen2)

---

## Project Structure

```text
src/
├── app/
│   ├── page.tsx                        # Enterprise Landing Page (/)
│   ├── create/page.tsx                 # Voice Shop Builder (/create)
│   ├── my-stores/page.tsx              # My Shops Dashboard (/my-stores)
│   ├── s/[slug]/page.tsx               # SSR Public Storefront (/s/[slug])
│   ├── s/[slug]/share/page.tsx         # WhatsApp Sticker & QR Share Kit
│   └── api/
│       ├── gemini/extract/route.ts     # Voice/text to structured storefront JSON
│       ├── gemini/translate/route.ts   # Live multi-language UI translation
│       ├── geocode/route.ts            # Reverse geocoding (Google Maps + Nominatim)
│       ├── tts/route.ts                # Native Indian-language TTS audio endpoint
│       ├── slugs/check/route.ts        # Unique slug availability checker
│       └── stores/                     # SQLite CRUD & atomic slug publishing
├── components/
│   ├── LandingPageClient.tsx           # Landing page + #MadeInSpeakMe showcase
│   ├── MyStoresClient.tsx              # Searchable dashboard & theme switcher
│   ├── ShareKitClient.tsx              # Sticker, QR poster & shop photo UI
│   ├── i18n/LanguageProvider.tsx       # Live Gemini translation context
│   ├── onboarding/                     # Voice studio, live preview & publish modal
│   └── templates/                      # 4 responsive MSME storefront templates
├── lib/
│   ├── db.ts                           # node:sqlite database & atomic slug engine
│   ├── i18n-strings.ts                 # UI copy & supported Indian languages
│   └── whatsapp-sticker.ts             # 512x512 WebP sticker & QR poster engine
└── types/                              # Storefront & node:sqlite TypeScript types
```

---

## Local Development

### Prerequisites
- **Node.js 22+** (required for built-in `node:sqlite`)
- A **Gemini API Key** from https://aistudio.google.com/apikey
- *(Optional)* A **Google Maps Geocoding API Key** (automatically falls back to OpenStreetMap Nominatim if omitted)

### Setup & Run
```bash
# 1. Install dependencies
npm install

# 2. Configure environment variables
cp .env.example .env.local
# Add GEMINI_API_KEY (and optional GOOGLE_MAPS_API_KEY) to .env.local

# 3. Start the dev server
npm run dev
```

Open http://localhost:3000 in your browser.

---

## Testing

```bash
# TypeScript check + production build
npx tsc --noEmit
npm run build

# SQLite & atomic slug collision E2E test
node scripts/e2e-verify.mjs

# Live HTTP + SSR E2E verification across all routes & templates
node scripts/http-e2e.mjs
```

---

## Docker & Google Cloud Run Deployment

### Run Locally with Docker
```bash
docker build -t speakme .
docker run -p 8080:8080 --env-file .env.local speakme
```

### Deploy to Google Cloud Run (`asia-south1`) with Persistent SQLite
```bash
# 1. Create a Cloud Storage bucket once (stores speakme.db across redeploys)
gcloud storage buckets create gs://YOUR_DB_BUCKET --location=asia-south1

# 2. Deploy with Gen2 volume mount pinned to 1 instance
gcloud run deploy speakme \
  --source . \
  --project=YOUR_PROJECT_ID \
  --region=asia-south1 \
  --allow-unauthenticated \
  --port=8080 \
  --execution-environment=gen2 \
  --min-instances=1 \
  --max-instances=1 \
  --add-volume="name=sqlite-vol,type=cloud-storage,bucket=YOUR_DB_BUCKET" \
  --add-volume-mount="volume=sqlite-vol,mount-path=/app/data" \
  --set-env-vars="GEMINI_API_KEY=YOUR_GEMINI_KEY,GOOGLE_MAPS_API_KEY=YOUR_GMAPS_KEY"
```

Subsequent redeploys automatically preserve your existing env vars, scaling config, and mounted `/app/data` volume:
```bash
gcloud run deploy speakme --source . --project=YOUR_PROJECT_ID --region=asia-south1 --allow-unauthenticated
```

---

`#MadeInSpeakMe`
