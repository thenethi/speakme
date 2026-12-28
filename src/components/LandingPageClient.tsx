"use client";

import Link from "next/link";
import { SUPPORTED_LANGUAGES } from "@/lib/i18n-strings";
import {
  LanguageSwitcher,
  useLanguage,
} from "@/components/i18n/LanguageProvider";

const MARQUEE_SHOPS = [
  "किराना स्टोर",
  "కిరాణా షాప్",
  "மளிகை கடை",
  "ಕಿರಾಣಿ ಅಂಗಡಿ",
  "ब्यूटी पार्लर",
  "టిఫిన్ సెంటర్",
  "டெய்லர் ஷாப்",
  "मिठाई दुकान",
  "మొబైల్ రిపేర్",
  "बेकरी & केक",
];

const MADE_IN_SPEAKME_EXAMPLES = [
  {
    name: "Ramesh Kirana Store",
    area: "Kukatpally, Hyderabad",
    theme: "Kirana Fresh",
    lang: "Hindi",
    slug: "speakme.app/s/ramesh-kirana",
    img: "/images/kirana-hero.png",
  },
  {
    name: "Sri Lakshmi Beauty Studio",
    area: "Madhapur, Hyderabad",
    theme: "Salon Luxe",
    lang: "Telugu",
    slug: "speakme.app/s/sri-lakshmi",
    img: "/images/salon-hero.png",
  },
  {
    name: "Amma Home Tiffin",
    area: "Adyar, Chennai",
    theme: "Food Warm",
    lang: "Tamil",
    slug: "speakme.app/s/amma-tiffin",
    img: "/images/food-hero.png",
  },
  {
    name: "Classic Stitch Tailors",
    area: "Indiranagar, Bengaluru",
    theme: "Service Pro",
    lang: "Kannada",
    slug: "speakme.app/s/classic-stitch",
    img: "/images/service-hero.png",
  },
];

export function LandingPageClient() {
  const { t, langCode, isTranslating, setLanguage } = useLanguage();

  return (
    <div className="bg-white text-black selection:bg-blue-600 selection:text-white">
      {/* Enterprise Navigation Bar */}
      <header className="fixed top-0 inset-x-0 z-50 border-b border-gray-200/90 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 h-16 sm:px-6">
          <div className="flex items-center gap-8">
            <Link href="/" className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-sm font-extrabold text-white">
                S
              </span>
              <span className="text-[15px] font-extrabold tracking-tight text-black">
                SpeakMe
              </span>
            </Link>

            <nav className="hidden md:flex items-center gap-6 text-[13px] font-medium text-gray-600">
              <a href="#how-it-works" className="hover:text-black transition-colors">
                {t("how_badge")}
              </a>
              <a href="#designs" className="hover:text-black transition-colors">
                {t("tpl_badge")}
              </a>
              <a href="#showcase" className="hover:text-black transition-colors">
                {t("made_badge")}
              </a>
              <a href="#share-kit" className="hover:text-black transition-colors">
                {t("share_badge")}
              </a>
            </nav>
          </div>

          <div className="flex items-center gap-2.5">
            <LanguageSwitcher />
            <Link
              href="/my-stores"
              className="hidden sm:inline-flex items-center rounded-lg border border-gray-200 bg-white px-3.5 py-2 text-xs font-semibold text-gray-800 hover:bg-gray-50 transition-colors"
            >
              {t("nav_my_stores")}
            </Link>
            <Link
              href="/create"
              className="shimmer-btn inline-flex items-center rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 transition-colors"
            >
              {t("nav_start_free")}
            </Link>
          </div>
        </div>
      </header>

      {/* =====================================================================
          SECTION 1: ENTERPRISE HERO (100% Device Height)
         ===================================================================== */}
      <section className="min-h-[100dvh] flex flex-col justify-between bg-white pt-16 border-b border-gray-200">
        <div className="mx-auto max-w-6xl w-full flex-1 flex flex-col justify-center px-4 sm:px-6 py-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Copy */}
            <div className="lg:col-span-6">
              <div className="inline-flex items-center gap-2 rounded-md border border-blue-100 bg-blue-50/70 px-3 py-1 text-xs font-semibold text-blue-700">
                <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />
                <span>{t("hero_badge")}</span>
              </div>

              <h1 className="mt-5 text-4xl sm:text-5xl lg:text-[56px] font-extrabold tracking-[-0.035em] leading-[1.06] text-black">
                {t("hero_title")}
              </h1>

              <p className="mt-5 text-base sm:text-[17px] text-gray-600 leading-relaxed max-w-lg">
                {t("hero_subtitle")}
              </p>

              {/* CTA Row */}
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  href="/create"
                  className="shimmer-btn inline-flex items-center justify-center rounded-lg bg-blue-600 px-6 py-3.5 text-sm font-semibold text-white shadow-xs hover:bg-blue-700 transition-colors"
                >
                  {t("hero_cta_primary")}
                </Link>
                <Link
                  href="/my-stores"
                  className="inline-flex items-center justify-center rounded-lg border border-gray-200 bg-white px-5 py-3.5 text-sm font-semibold text-black hover:bg-gray-50 transition-colors"
                >
                  {t("hero_cta_secondary")}
                </Link>
              </div>

              {/* Clean Language Bar */}
              <div className="mt-8 pt-6 border-t border-gray-100">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-400 mb-2.5">
                  Translate this page live
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {SUPPORTED_LANGUAGES.slice(0, 7).map((lang) => {
                    const active = langCode === lang.code;
                    return (
                      <button
                        key={lang.code}
                        type="button"
                        disabled={isTranslating}
                        onClick={() => void setLanguage(lang.code)}
                        className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer border ${
                          active
                            ? "bg-blue-600 text-white border-blue-600"
                            : "bg-white text-gray-600 border-gray-200 hover:border-gray-400 hover:text-black"
                        }`}
                      >
                        {lang.nativeLabel}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right Realistic Product Mockup Window */}
            <div className="lg:col-span-6">
              <div className="rounded-xl border border-gray-200 bg-white shadow-[0_20px_50px_-20px_rgba(15,23,42,0.14)] overflow-hidden">
                {/* Browser Top Bar */}
                <div className="flex items-center justify-between border-b border-gray-200 bg-gray-50 px-4 py-2.5">
                  <div className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-gray-300" />
                    <span className="h-2.5 w-2.5 rounded-full bg-gray-300" />
                    <span className="h-2.5 w-2.5 rounded-full bg-gray-300" />
                  </div>
                  <div className="rounded-md border border-gray-200 bg-white px-3 py-0.5 font-mono text-[11px] text-gray-500">
                    speakme.app/s/ramesh-kirana
                  </div>
                  <span className="text-[11px] font-semibold text-blue-600">
                    Live
                  </span>
                </div>

                {/* Storefront Photo Header */}
                <div className="relative h-44 bg-gray-900">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/kirana-hero.png"
                    alt="Ramesh Kirana Store preview"
                    className="h-full w-full object-cover opacity-85"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
                  <div className="absolute bottom-4 left-5 right-5 flex items-end justify-between text-white">
                    <div>
                      <span className="inline-block rounded bg-blue-600 px-2 py-0.5 text-[10px] font-semibold mb-1.5">
                        Kirana &amp; Daily Needs
                      </span>
                      <p className="text-xl font-extrabold leading-tight">
                        Ramesh Kirana Store
                      </p>
                      <p className="text-xs text-gray-200 mt-0.5">
                        Kukatpally, Hyderabad • Open 7 AM to 10 PM
                      </p>
                    </div>
                  </div>
                </div>

                {/* Storefront Sample Rows */}
                <div className="p-5 space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-lg border border-gray-200 bg-gray-50/70 p-3">
                      <div className="flex items-center justify-between">
                        <p className="text-xs font-bold text-black">
                          Fresh Vegetables
                        </p>
                        <span className="text-xs font-bold text-blue-600">
                          ₹40
                        </span>
                      </div>
                      <p className="text-[11px] text-gray-500 mt-0.5">
                        Daily morning farm stock
                      </p>
                    </div>
                    <div className="rounded-lg border border-gray-200 bg-gray-50/70 p-3">
                      <div className="flex items-center justify-between">
                        <p className="text-xs font-bold text-black">
                          Rice &amp; Pulses
                        </p>
                        <span className="text-xs font-bold text-blue-600">
                          ₹65
                        </span>
                      </div>
                      <p className="text-[11px] text-gray-500 mt-0.5">
                        Sona Masoori, Toor Dal, Atta
                      </p>
                    </div>
                  </div>

                  {/* Voice Transcript Status Strip */}
                  <div className="flex items-center justify-between rounded-lg border border-blue-100 bg-blue-50/60 px-3.5 py-2.5">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-blue-600 text-white">
                        <svg
                          className="h-3.5 w-3.5"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.4"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
                          <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
                        </svg>
                      </span>
                      <p className="text-xs font-medium text-gray-700 truncate">
                        Built by voice in 38 seconds • Home Delivery &amp; UPI enabled
                      </p>
                    </div>
                    <span className="shrink-0 text-xs font-bold text-blue-600 ml-2">
                      WhatsApp Ready
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Clean Hairline Marquee Strip */}
        <div className="marquee-wrapper border-t border-gray-200 bg-gray-50/80 py-3.5 overflow-hidden">
          <div className="animate-marquee items-center gap-10">
            {[...MARQUEE_SHOPS, ...MARQUEE_SHOPS].map((item, idx) => (
              <span
                key={`${item}-${idx}`}
                className="flex items-center gap-10 text-xs font-semibold tracking-wide text-gray-500 whitespace-nowrap"
              >
                <span>{item}</span>
                <span className="h-1 w-1 rounded-full bg-gray-300" />
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 2: HOW IT WORKS (Structured Enterprise Bento, 100dvh)
         ===================================================================== */}
      <section
        id="how-it-works"
        className="min-h-[100dvh] flex flex-col justify-center bg-gray-50/60 py-20 px-4 sm:px-6 border-b border-gray-200"
      >
        <div className="mx-auto max-w-6xl w-full">
          <div className="max-w-2xl mb-10">
            <p className="text-xs font-bold uppercase tracking-wider text-blue-600">
              {t("how_badge")}
            </p>
            <h2 className="mt-2.5 text-3xl sm:text-4xl font-extrabold tracking-[-0.03em] text-black">
              {t("how_title")}
            </h2>
            <p className="mt-3 text-base text-gray-600">
              {t("how_subtitle")}
            </p>
          </div>

          {/* 12-Col Bento Architecture */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
            <div className="shimmer-card md:col-span-7 rounded-xl border border-gray-200 bg-white p-6 flex flex-col justify-between">
              <div>
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-blue-50 text-xs font-bold text-blue-600">
                  1
                </span>
                <h3 className="mt-4 text-xl font-bold text-black">
                  {t("how_step1_title")}
                </h3>
                <p className="mt-2 text-sm text-gray-600 leading-relaxed max-w-lg">
                  {t("how_step1_desc")}
                </p>
              </div>
              <div className="mt-6 rounded-lg border border-gray-200 bg-gray-50 p-4 flex items-center justify-between">
                <div className="flex items-end gap-1 h-6">
                  {[35, 70, 95, 50, 85, 100, 45, 75, 90, 40, 65, 80].map(
                    (h, i) => (
                      <span
                        key={i}
                        className="w-1.5 rounded-full bg-blue-600"
                        style={{ height: `${h}%` }}
                      />
                    )
                  )}
                </div>
                <span className="text-xs font-semibold text-gray-500">
                  Auto-detects 22 Indian languages
                </span>
              </div>
            </div>

            <div className="shimmer-card md:col-span-5 rounded-xl border border-gray-200 bg-white p-6 flex flex-col justify-between">
              <div>
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-blue-50 text-xs font-bold text-blue-600">
                  2
                </span>
                <h3 className="mt-4 text-xl font-bold text-black">
                  {t("how_step2_title")}
                </h3>
                <p className="mt-2 text-sm text-gray-600 leading-relaxed">
                  {t("how_step2_desc")}
                </p>
              </div>
              <div className="mt-6 space-y-2 border-t border-gray-100 pt-4 text-xs">
                <div className="flex justify-between text-gray-700 font-medium">
                  <span>Daily Groceries &amp; Staples</span>
                  <span className="font-bold text-blue-600">₹50+</span>
                </div>
                <div className="flex justify-between text-gray-700 font-medium">
                  <span>Home Delivery (3 km radius)</span>
                  <span className="font-bold text-black">Included</span>
                </div>
              </div>
            </div>

            <div className="shimmer-card md:col-span-12 rounded-xl border border-gray-200 bg-white p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
              <div className="flex items-start gap-4 max-w-2xl">
                <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-blue-50 text-xs font-bold text-blue-600 mt-0.5">
                  3
                </span>
                <div>
                  <h3 className="text-xl font-bold text-black">
                    {t("how_step3_title")}
                  </h3>
                  <p className="mt-1.5 text-sm text-gray-600">
                    {t("how_step3_desc")}
                  </p>
                </div>
              </div>
              <Link
                href="/create"
                className="shimmer-btn shrink-0 inline-flex items-center justify-center rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700 transition-colors"
              >
                {t("how_cta")}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 3: 4 SHOP DESIGNS (Clean Framed Photo Cards, 100dvh)
         ===================================================================== */}
      <section
        id="designs"
        className="min-h-[100dvh] flex flex-col justify-center bg-white py-20 px-4 sm:px-6 border-b border-gray-200"
      >
        <div className="mx-auto max-w-6xl w-full">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div className="max-w-xl">
              <p className="text-xs font-bold uppercase tracking-wider text-blue-600">
                {t("tpl_badge")}
              </p>
              <h2 className="mt-2.5 text-3xl sm:text-4xl font-extrabold tracking-[-0.03em] text-black">
                {t("tpl_title")}
              </h2>
              <p className="mt-2.5 text-base text-gray-600">
                {t("tpl_subtitle")}
              </p>
            </div>
            <Link
              href="/create"
              className="shimmer-btn shrink-0 inline-flex items-center justify-center rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700 transition-colors"
            >
              {t("tpl_cta")}
            </Link>
          </div>

          {/* Crisp White Framed Cards (no text dumped on top of photos) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              {
                name: t("tpl_kirana_name"),
                desc: t("tpl_kirana_desc"),
                img: "/images/kirana-hero.png",
                tag: "Grocery",
              },
              {
                name: t("tpl_salon_name"),
                desc: t("tpl_salon_desc"),
                img: "/images/salon-hero.png",
                tag: "Beauty",
              },
              {
                name: t("tpl_food_name"),
                desc: t("tpl_food_desc"),
                img: "/images/food-hero.png",
                tag: "Tiffin & Food",
              },
              {
                name: t("tpl_service_name"),
                desc: t("tpl_service_desc"),
                img: "/images/service-hero.png",
                tag: "Services",
              },
            ].map((tpl) => (
              <Link
                key={tpl.name}
                href="/create"
                className="shimmer-card group rounded-xl border border-gray-200 bg-white overflow-hidden flex flex-col"
              >
                <div className="h-44 overflow-hidden bg-gray-100">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={tpl.img}
                    alt={tpl.name}
                    className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <span className="text-[11px] font-semibold text-blue-600">
                      {tpl.tag}
                    </span>
                    <h3 className="mt-1 text-base font-bold text-black">
                      {tpl.name}
                    </h3>
                    <p className="mt-1.5 text-xs text-gray-600 leading-relaxed">
                      {tpl.desc}
                    </p>
                  </div>
                  <span className="mt-4 inline-flex items-center text-xs font-semibold text-blue-600 group-hover:underline">
                    Use this design →
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 4: #MadeInSpeakMe MARQUEE + TESTIMONIALS (100dvh)
         ===================================================================== */}
      <section
        id="showcase"
        className="min-h-[100dvh] flex flex-col justify-center bg-gray-50/60 py-20 overflow-hidden border-b border-gray-200"
      >
        <div className="mx-auto max-w-6xl w-full px-4 sm:px-6 mb-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="max-w-xl">
              <p className="text-xs font-bold uppercase tracking-wider text-blue-600">
                {t("made_badge")}
              </p>
              <h2 className="mt-2.5 text-3xl sm:text-4xl font-extrabold tracking-[-0.03em] text-black">
                {t("made_title")}
              </h2>
              <p className="mt-2 text-base text-gray-600">
                {t("made_subtitle")}
              </p>
            </div>
            <Link
              href="/create"
              className="shimmer-btn shrink-0 inline-flex items-center justify-center rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700 transition-colors"
            >
              {t("made_cta")}
            </Link>
          </div>
        </div>

        {/* #MadeInSpeakMe Horizontal Marquee Cards */}
        <div className="marquee-wrapper w-full overflow-hidden py-2">
          <div className="animate-marquee-slow gap-5 px-4">
            {[...MADE_IN_SPEAKME_EXAMPLES, ...MADE_IN_SPEAKME_EXAMPLES].map(
              (shop, idx) => (
                <Link
                  key={`${shop.name}-${idx}`}
                  href="/create"
                  className="shimmer-card w-80 shrink-0 rounded-xl border border-gray-200 bg-white overflow-hidden"
                >
                  <div className="h-36 bg-gray-100 overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={shop.img}
                      alt={shop.name}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="p-4">
                    <div className="flex items-center justify-between text-[11px] mb-1.5">
                      <span className="font-mono font-semibold text-blue-600">
                        #MadeInSpeakMe
                      </span>
                      <span className="text-gray-500 font-medium">
                        {shop.theme}
                      </span>
                    </div>
                    <p className="text-sm font-bold text-black truncate">
                      {shop.name}
                    </p>
                    <p className="text-xs text-gray-500 mt-0.5 truncate">
                      {shop.area} • {shop.lang}
                    </p>
                    <p className="mt-2.5 pt-2.5 border-t border-gray-100 font-mono text-[11px] text-gray-400 truncate">
                      {shop.slug}
                    </p>
                  </div>
                </Link>
              )
            )}
          </div>
        </div>

        {/* Customer Testimonials */}
        <div className="mx-auto max-w-6xl w-full px-4 sm:px-6 mt-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              {
                quote: t("test_1_quote"),
                author: t("test_1_author"),
                initials: "RR",
                role: "Kirana Owner",
              },
              {
                quote: t("test_2_quote"),
                author: t("test_2_author"),
                initials: "LD",
                role: "Salon Owner",
              },
              {
                quote: t("test_3_quote"),
                author: t("test_3_author"),
                initials: "MS",
                role: "Tiffin Kitchen",
              },
            ].map((item) => (
              <figure
                key={item.author}
                className="rounded-xl border border-gray-200 bg-white p-6 flex flex-col justify-between gap-5"
              >
                <p className="text-sm text-gray-700 leading-relaxed">
                  &ldquo;{item.quote}&rdquo;
                </p>
                <figcaption className="flex items-center gap-3 pt-4 border-t border-gray-100">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-50 text-xs font-bold text-blue-700">
                    {item.initials}
                  </span>
                  <div>
                    <p className="text-xs font-bold text-black">{item.author}</p>
                    <p className="text-[11px] text-gray-500">{item.role}</p>
                  </div>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 5: WHATSAPP STICKER & QR SHARE KIT (100dvh)
         ===================================================================== */}
      <section
        id="share-kit"
        className="min-h-[100dvh] flex flex-col justify-center bg-white py-20 px-4 sm:px-6 border-b border-gray-200"
      >
        <div className="mx-auto max-w-6xl w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6">
            <p className="text-xs font-bold uppercase tracking-wider text-blue-600">
              {t("share_badge")}
            </p>
            <h2 className="mt-2.5 text-3xl sm:text-4xl font-extrabold tracking-[-0.03em] text-black">
              {t("share_title")}
            </h2>
            <p className="mt-3 text-base text-gray-600 leading-relaxed">
              {t("share_subtitle")}
            </p>

            <div className="mt-7 divide-y divide-gray-100 border-y border-gray-100">
              {[
                t("share_feat1"),
                t("share_feat2"),
                t("share_feat3"),
                t("share_feat4"),
              ].map((feat) => (
                <div
                  key={feat}
                  className="py-3.5 flex items-center gap-3 text-sm font-medium text-gray-800"
                >
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-blue-600" />
                  <span>{feat}</span>
                </div>
              ))}
            </div>

            <div className="mt-8">
              <Link
                href="/create"
                className="shimmer-btn inline-flex items-center justify-center rounded-lg bg-blue-600 px-6 py-3.5 text-sm font-semibold text-white hover:bg-blue-700 transition-colors"
              >
                {t("share_cta")}
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="rounded-xl border border-gray-200 bg-gray-50 p-8 sm:p-10 flex flex-col sm:flex-row items-center justify-center gap-6">
              {/* WhatsApp Sticker Preview */}
              <div className="w-52 h-52 rounded-[32px] bg-blue-600 p-5 text-white shadow-lg border-4 border-white flex flex-col items-center justify-between text-center shrink-0">
                <span className="rounded bg-white/15 px-2.5 py-0.5 text-[10px] font-semibold">
                  KIRANA STORE
                </span>
                <div>
                  <p className="text-base font-extrabold leading-tight">
                    Ramesh Kirana
                  </p>
                  <span className="mt-1.5 inline-block rounded bg-white px-2 py-0.5 text-[10px] font-bold text-blue-700">
                    Order on WhatsApp
                  </span>
                </div>
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-white text-black font-mono text-[9px] font-bold">
                  QR
                </div>
              </div>

              {/* Spec Summary Card */}
              <div className="rounded-xl border border-gray-200 bg-white p-5 w-full sm:w-56 space-y-3">
                <p className="text-xs font-bold text-black">Export Ready</p>
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-gray-500">Sticker Size</span>
                    <span className="font-semibold text-black">512 × 512</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Format</span>
                    <span className="font-semibold text-black">WebP</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">File Weight</span>
                    <span className="font-semibold text-blue-600">&lt; 100 KB</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Counter QR</span>
                    <span className="font-semibold text-black">Print PNG</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 6: ENTERPRISE CLOSING CTA + FOOTER (100dvh)
         ===================================================================== */}
      <section className="min-h-[100dvh] flex flex-col justify-between bg-white px-4 sm:px-6 pt-20 pb-10">
        <div className="mx-auto max-w-4xl w-full flex-1 flex flex-col justify-center text-center">
          <div className="rounded-2xl border border-gray-200 bg-gray-50/70 px-6 py-16 sm:px-14">
            <p className="text-xs font-bold uppercase tracking-wider text-blue-600">
              {t("final_badge")}
            </p>
            <h2 className="mt-3 text-3xl sm:text-5xl font-extrabold tracking-[-0.03em] leading-[1.08] text-black max-w-2xl mx-auto">
              {t("final_title")}
            </h2>
            <p className="mt-4 text-base text-gray-600 max-w-xl mx-auto leading-relaxed">
              {t("final_subtitle")}
            </p>

            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link
                href="/create"
                className="shimmer-btn w-full sm:w-auto inline-flex items-center justify-center rounded-lg bg-blue-600 px-7 py-3.5 text-sm font-semibold text-white hover:bg-blue-700 transition-colors"
              >
                {t("final_cta_primary")}
              </Link>
              <Link
                href="/my-stores"
                className="w-full sm:w-auto inline-flex items-center justify-center rounded-lg border border-gray-200 bg-white px-6 py-3.5 text-sm font-semibold text-black hover:bg-gray-50 transition-colors"
              >
                {t("final_cta_secondary")}
              </Link>
            </div>
          </div>
        </div>

        {/* Clean Enterprise Footer */}
        <footer className="mx-auto max-w-6xl w-full border-t border-gray-200 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-gray-500">
          <div className="flex items-center gap-2.5">
            <span className="flex h-6 w-6 items-center justify-center rounded bg-blue-600 text-[11px] font-extrabold text-white">
              S
            </span>
            <span className="font-bold text-black">SpeakMe</span>
            <span>• #MadeInSpeakMe</span>
          </div>
          <div className="flex items-center gap-5 font-medium">
            <Link href="/create" className="hover:text-black transition-colors">
              {t("nav_start_free")}
            </Link>
            <Link href="/my-stores" className="hover:text-black transition-colors">
              {t("nav_my_stores")}
            </Link>
          </div>
        </footer>
      </section>
    </div>
  );
}
