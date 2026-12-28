export interface SupportedLanguage {
  code: string;
  name: string;
  nativeLabel: string;
}

export const SUPPORTED_LANGUAGES: SupportedLanguage[] = [
  { code: "en-IN", name: "English", nativeLabel: "English" },
  { code: "hi-IN", name: "Hindi", nativeLabel: "हिन्दी" },
  { code: "te-IN", name: "Telugu", nativeLabel: "తెలుగు" },
  { code: "ta-IN", name: "Tamil", nativeLabel: "தமிழ்" },
  { code: "kn-IN", name: "Kannada", nativeLabel: "ಕನ್ನಡ" },
  { code: "mr-IN", name: "Marathi", nativeLabel: "मराठी" },
  { code: "bn-IN", name: "Bengali", nativeLabel: "বাংলা" },
  { code: "gu-IN", name: "Gujarati", nativeLabel: "ગુજરાતી" },
  { code: "ml-IN", name: "Malayalam", nativeLabel: "മലയാളം" },
];

export const DEFAULT_UI_STRINGS = {
  // Navbar
  nav_my_stores: "My Shops",
  nav_start_free: "Start Free",

  // Section 1: Hero
  hero_badge: "No forms. 22 Indian languages. Ready in 1 minute.",
  hero_title: "Talk about your shop. Get a website.",
  hero_subtitle:
    "No typing and no English needed. Just tap the mic, speak in your own language, and get a shop website with a WhatsApp sticker.",
  hero_cta_primary: "Tap and Speak Now",
  hero_cta_secondary: "See My Shops",
  hero_scroll_hint: "Scroll down",

  // Section 2: How It Works
  how_badge: "How it works",
  how_title: "3 easy steps to put your shop online",
  how_subtitle:
    "Made for kirana stores, salons, tiffin centers, tailors, and local repair shops.",
  how_step1_title: "1. Tap and talk",
  how_step1_desc:
    "Speak in Hindi, Telugu, Tamil, Kannada, Marathi, Bengali, or English. We understand your language automatically.",
  how_step2_title: "2. We make your list",
  how_step2_desc:
    "Just say what shop you run. We add your services, prices, and shop map location for you.",
  how_step3_title: "3. Pick a design and share",
  how_step3_desc:
    "Choose from 4 clean shop designs, type your WhatsApp number, and your shop link is live.",
  how_cta: "Start Speaking Now",

  // Section 3: 4 Templates
  tpl_badge: "4 Shop Designs",
  tpl_title: "Pick a look made for your business",
  tpl_subtitle:
    "Every page opens fast on any phone and has Call, WhatsApp Order, and Maps buttons built in.",
  tpl_kirana_name: "Kirana Fresh",
  tpl_kirana_desc: "Clean green design with Home Delivery and UPI tags.",
  tpl_salon_name: "Salon Luxe",
  tpl_salon_desc: "Neat service list with starting prices and booking button.",
  tpl_food_name: "Food Warm",
  tpl_food_desc: "Clear menu cards with shop timings and quick order button.",
  tpl_service_name: "Service Pro",
  tpl_service_desc: "Simple layout with Call Now and Directions pinned at the bottom.",
  tpl_cta: "Try All 4 Designs Free",

  // Section 4: #MadeInSpeakMe Showcase + Testimonials
  made_badge: "#MadeInSpeakMe",
  made_title: "Shops built by speaking in 1 minute",
  made_subtitle:
    "Real examples of local shops and what Indian shop owners say after going online.",
  made_cta: "Build One Like These",
  test_1_quote:
    "I just spoke in Hindi for 30 seconds. My whole kirana shop website and WhatsApp sticker were ready before my tea got cold.",
  test_1_author: "Ramesh Rao, Kukatpally",
  test_2_quote:
    "I never knew how to make a website. I spoke in Telugu and now my regular salon customers book directly on WhatsApp.",
  test_2_author: "Lakshmi Devi, Madhapur",
  test_3_quote:
    "We printed the counter QR and sent our sticker to 40 families. Lunch tiffin orders doubled in the very first week.",
  test_3_author: "Murugan S., Adyar",

  // Section 5: WhatsApp Sticker & QR Kit
  share_badge: "Share with customers",
  share_title: "Get your own WhatsApp sticker and shop QR",
  share_subtitle:
    "Send your shop sticker to regular customers on WhatsApp or print the QR code for your shop counter.",
  share_feat1: "WhatsApp sticker ready to send (512x512 WebP)",
  share_feat2: "One tap to share on WhatsApp chats and Status",
  share_feat3: "Printable QR code poster for your shop counter",
  share_feat4: "Add a photo of your shopfront in one tap",
  share_cta: "Make My Sticker and QR",

  // Section 6: Final CTA
  final_badge: "Free to start",
  final_title: "Your customers are on WhatsApp. Put your shop there today.",
  final_subtitle:
    "No login needed. No monthly fee. Tap once, talk about your shop, and share your link right away.",
  final_cta_primary: "Create My Free Shop",
  final_cta_secondary: "See My Shops",
} as const;

export type UiStringKey = keyof typeof DEFAULT_UI_STRINGS;
