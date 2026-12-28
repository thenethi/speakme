# SpeakMe for Indian MSMEs — Research & Architecture (Next.js + Antigravity + Firebase)

## 1. Problem & Opportunity
- **Gap:** Millions of Indian micro-businesses (kirana stores, salons, tailors, repair shops, tiffin services) cannot afford websites or type in English to fill out complex onboarding forms.
- **Solution:** A **zero-form, voice-first** AI web generator built with **Next.js (App Router)** in **Google Antigravity**. A shopkeeper taps once, speaks in their mother tongue (supporting India's 22 scheduled languages, starting with Hindi, Telugu, Tamil, Kannada, Marathi, and Bengali), picks from 4 clean templates, verifies their mobile number via **Firebase Phone Auth (OTP)**, and SpeakMe deploys a live, mobile-friendly digital storefront with a **unique URL slug** and a **custom WhatsApp Sticker** to share with customers.
- **Core Value:** Built on Showcaseme Technologies' SpeakMe concept—replacing typing and English literacy with natural spoken conversation.

## 2. Voice-First Onboarding & Auth Flow
1. **One-Tap Start:** Big microphone button on mobile. No login wall or text forms before the first interaction so owners experience the magic immediately.
2. **Auto-Language Detection:** User speaks naturally. SpeakMe detects the language and responds in the same language.
3. **Live Location Capture:** App requests browser geolocation permission and calls a Next.js API route wrapping **Google Maps Platform (Geocoding API)** to auto-fill the street address, pin coordinates, and Google Maps link.
4. **AI Service Expansion:** If the owner simply says "kirana" or "ladies salon," Gemini uses structured output (function calling) to auto-generate relevant service categories, descriptions, and common offerings—then reads them back in voice for a quick "Haan / Nahi" confirmation.
5. **Template Selection (4 Presets):** Show a visual carousel of 4 pre-built templates tailored to Indian MSMEs. The owner can tap one or say "pehla wala" / "dusra wala" by voice.
6. **Mobile + OTP Verification (Firebase Phone Auth):** Right before publishing, the owner confirms their `+91` mobile number (pre-filled if spoken during onboarding) and verifies a 6-digit OTP via **Firebase Phone Auth** (invisible reCAPTCHA). This binds the storefront to their verified `uid` so they can return anytime to edit it.
7. **Unique Slug Generation:** System auto-generates a clean, unique slug (e.g., `ramesh-kirana-kukatpally`). If taken, appends a short unique suffix (e.g., `-2` or `-hy4`) guaranteed via a **Firestore atomic transaction**.
8. **Instant Storefront + WhatsApp Sticker:** Generates the public SSR URL (`speakme.app/s/<unique-slug>`), a printable shop QR code, and a downloadable/shareable **WhatsApp Sticker (512×512 WebP)** featuring the shop name, tagline/offer, and QR/handle.

## 3. Authentication & Database Strategy
### A. Database: Firebase Firestore (`asia-south1` Mumbai)
- **Why:** Native to Google Cloud, zero extra servers to manage, generous free tier (1 GiB storage, 50K reads/day, 20K writes/day, 20K deletes/day).
- **Collections:**
  - `stores/{storeId}`: Full storefront document, indexed by `ownerUid` and `slug`.
  - `slugs/{slug}`: Lightweight lock collection mapping `{ slug: { storeId, ownerUid, createdAt } }` used inside `runTransaction()` to guarantee zero slug collisions.

### B. Auth: Firebase Phone Auth (Mobile + OTP)
- **Flow:** Client uses `signInWithPhoneNumber()` + invisible `RecaptchaVerifier` → sends verified Firebase `idToken` in the `Authorization: Bearer <token>` header to Next.js API routes (`/api/stores`) → `firebase-admin` calls `verifyIdToken()` on the server before writing.
- **Cost & Security Guardrails:**
  - Requires Firebase **Blaze** plan. First 10 SMS/day are free; India (`+91`) SMS OTPs are ~$0.07/SMS (~₹6/OTP) thereafter.
  - Use **fictional test phone numbers** in Firebase Console during dev/demos (₹0 cost).
  - Restrict **SMS Region Policy** to **India (+91) only** to prevent SMS-pumping fraud.
  - *Scale Path:* Once past a few hundred active users, swap the SMS sender to an Indian provider (MSG91 / Fast2SMS at ~₹0.35/OTP) while keeping Firebase Custom Tokens & Firestore.

### C. Recommended Firestore Security Rules
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Public read for live storefronts; writes strictly via Admin SDK or verified owner
    match /stores/{storeId} {
      allow read: if true;
      allow create: if request.auth != null && request.resource.data.ownerUid == request.auth.uid;
      allow update, delete: if request.auth != null && resource.data.ownerUid == request.auth.uid;
    }
    match /slugs/{slug} {
      allow read: if true;
      allow write: if false; // Written atomically via Next.js firebase-admin API routes only
    }
  }
}
```

## 4. The 4 Storefront Templates
1. **Kirana / Local Mart (`kirana-fresh`)** — Warm green & cream palette, category-based product/service grid, bold "Order on WhatsApp" & Home Delivery badges.
2. **Salon / Beauty & Wellness (`salon-luxe`)** — Clean rose/charcoal aesthetic, sleek service list with starting prices, "Book Appointment on WhatsApp" CTA.
3. **Food / Tiffin / Bakery (`food-warm`)** — Appetizing saffron/terracotta palette, menu-style card layout, opening hours prominently highlighted.
4. **Services / Repair / Tailor (`service-pro`)** — Trustworthy indigo/slate layout, clear service highlights, "Call Now" & "Get Directions" pinned at the bottom.

## 5. WhatsApp Sticker Specification
- **Format:** Static WebP (`.webp`)
- **Dimensions:** Exactly `512 × 512 px` with transparent or clean rounded-badge background
- **File Size:** `< 100 KB` (strict WhatsApp requirement)
- **Content:** Generated client-side using HTML5 Canvas / SVG-to-WebP (shop name, category badge, short CTA, mini URL slug/QR).
- **Sharing:** Download button + Web Share API (`navigator.share({ files: [stickerFile] })`) for direct sharing to WhatsApp on Android/iOS.

## 6. Recommended Data Schema (Firestore `stores/{storeId}`)
```json
{
  "id": "string (auto)",
  "ownerUid": "string (Firebase Auth UID)",
  "slug": "string (unique indexed, e.g., ramesh-kirana-kukatpally)",
  "templateId": "string ('kirana-fresh' | 'salon-luxe' | 'food-warm' | 'service-pro')",
  "language": "string (BCP-47 code, e.g., te-IN, hi-IN)",
  "business": {
    "name": "string",
    "category": "string (e.g., kirana, salon, tailor, food, repair)",
    "tagline": "string (AI-generated in local language + English)",
    "ownerName": "string (optional)"
  },
  "location": {
    "formattedAddress": "string (from Google Maps Geocoding)",
    "lat": "number",
    "lng": "number",
    "landmark": "string (spoken by owner)",
    "googleMapsUrl": "string",
    "serviceRadiusKm": "number (default 2-3 km)"
  },
  "services": [
    {
      "title": "string",
      "description": "string (AI-expanded)",
      "startingPriceINR": "number | null",
      "isAvailable": "boolean"
    }
  ],
  "contact": {
    "phone": "string (verified +91 format from Firebase Phone Auth)",
    "whatsappNumber": "string",
    "upiId": "string (optional)"
  },
  "operations": {
    "openingHours": "string (e.g., '8:00 AM - 10:00 PM')",
    "weeklyOff": "string (e.g., 'Tuesday')",
    "homeDelivery": "boolean",
    "acceptsUPI": "boolean",
    "acceptsCash": "boolean"
  },
  "media": {
    "shopPhotoUrl": "string (optional 1-tap camera snap)",
    "qrCodeDataUrl": "string",
    "whatsappStickerDataUrl": "string (512x512 WebP)"
  },
  "seo": {
    "metaDescription": "string (bilingual: local language + English)",
    "keywords": ["string"]
  },
  "createdAt": "timestamp",
  "updatedAt": "timestamp"
}
```

## 7. Technical Stack (Next.js Full-Stack + Google Cloud)
- **Framework:** **Next.js (App Router)** with TypeScript & Tailwind CSS — single codebase for UI, SSR public storefronts (`/s/[slug]`), and built-in backend API Route Handlers (`/api/*`).
- **IDE / Agent:** **Google Antigravity** (full-stack local/cloud repo, automated browser testing, direct Cloud Run deploy).
- **Voice & Conversation:** **Gemini Live API** over WebRTC/WebSocket with server-issued ephemeral tokens (`/api/gemini/token`) and function calling to progressively populate the storefront schema.
- **Location:** Browser Geolocation API + Next.js Route Handler (`/api/geocode`) calling **Google Maps Geocoding API**.
- **Auth & DB:** **Firebase Phone Auth** (Mobile + OTP) + **Firebase Firestore** (`asia-south1`).
- **Sticker & QR Engine:** Client-side Canvas → WebP (`512×512`, `<100KB`) + `qrcode` library.
- **Hosting:** Google Cloud Run (`output: 'standalone'` Next.js Docker container) in `asia-south1`.