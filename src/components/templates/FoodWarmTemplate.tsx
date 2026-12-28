import type { Storefront } from "@/types/storefront";

function buildWhatsAppUrl(store: Storefront, defaultMsg: string): string {
  const digits = (store.contact.whatsappNumber || store.contact.phone || "").replace(
    /[^\d]/g,
    ""
  );
  if (!digits) return "#contact";
  const normalized = digits.length === 10 ? `91${digits}` : digits;
  return `https://wa.me/${normalized}?text=${encodeURIComponent(defaultMsg)}`;
}

export function FoodWarmTemplate({ store }: { store: Storefront }) {
  const waUrl = buildWhatsAppUrl(
    store,
    `Namaste ${store.business.name}, I would like to order from your menu.`
  );
  const heroImage = store.media.shopPhotoUrl || "/images/food-hero.png";

  return (
    <div className="min-h-screen bg-white text-black pb-24">
      {/* Editorial Photo Hero */}
      <header className="relative overflow-hidden bg-gray-900 text-white">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={heroImage}
          alt={store.business.name}
          className="absolute inset-0 h-full w-full object-cover opacity-45"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/55 to-black/25" />

        <div className="relative mx-auto max-w-3xl px-5 pt-16 pb-10">
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-semibold backdrop-blur-sm">
              {store.business.category || "Fresh Food and Tiffin"}
            </span>
            {store.operations.homeDelivery && (
              <span className="rounded-full bg-blue-600 px-3 py-1 text-xs font-bold text-white">
                Home Delivery
              </span>
            )}
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
            {store.business.name}
          </h1>
          {store.business.tagline && (
            <p className="mt-3 text-base text-gray-200 max-w-xl leading-relaxed">
              {store.business.tagline}
            </p>
          )}

          <div className="mt-5 inline-flex flex-wrap items-center gap-3 rounded-full bg-black/40 px-4 py-2 text-xs font-semibold backdrop-blur-sm">
            <span>
              Hours: {store.operations.openingHours || "7:30 AM to 10:00 PM"}
            </span>
            {store.operations.weeklyOff && (
              <span>• Off: {store.operations.weeklyOff}</span>
            )}
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="shimmer-btn inline-flex items-center justify-center rounded-full bg-blue-600 px-6 py-3.5 text-sm font-bold text-white shadow-md hover:bg-blue-700 transition-colors"
            >
              Order Fresh on WhatsApp
            </a>
            {store.contact.phone && (
              <a
                href={`tel:${store.contact.phone}`}
                className="inline-flex items-center justify-center rounded-full border border-white/25 bg-white/10 px-5 py-3.5 text-sm font-semibold text-white hover:bg-white/20 transition-colors"
              >
                Call {store.contact.phone}
              </a>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-5 py-8 space-y-8">
        {/* Menu Grid */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-extrabold text-[#111110]">
              Menu and Specialties
            </h2>
            {store.operations.acceptsUPI && (
              <span className="text-xs font-bold text-amber-900 bg-amber-100 px-3 py-1 rounded-full">
                UPI Accepted
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {store.services.map((dish, idx) => (
              <div
                key={`${dish.title}-${idx}`}
                className="shimmer-card rounded-2xl bg-white border border-orange-200/70 p-4 flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-base font-bold text-[#111110]">
                      {dish.title}
                    </h3>
                    {dish.startingPriceINR != null && (
                      <span className="shrink-0 rounded-lg bg-orange-100 px-2.5 py-0.5 text-xs font-extrabold text-orange-900">
                        ₹{dish.startingPriceINR}
                      </span>
                    )}
                  </div>
                  <p className="mt-1.5 text-xs text-stone-600 leading-relaxed">
                    {dish.description}
                  </p>
                </div>

                <a
                  href={buildWhatsAppUrl(
                    store,
                    `Hi ${store.business.name}, please send me: ${dish.title}`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center rounded-xl bg-orange-50 py-2.5 text-xs font-bold text-orange-800 hover:bg-orange-100 transition-colors"
                >
                  Order on WhatsApp
                </a>
              </div>
            ))}
          </div>
        </section>

        {/* Address Card */}
        <section className="rounded-2xl bg-white border border-orange-200/70 p-5 flex items-start justify-between gap-4">
          <div>
            <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-orange-700">
              Kitchen Address
            </p>
            <p className="mt-1.5 text-sm font-bold text-[#111110]">
              {store.location.formattedAddress ||
                store.location.landmark ||
                "Local Kitchen"}
            </p>
            {store.location.landmark && store.location.formattedAddress && (
              <p className="text-xs text-stone-500 mt-0.5">
                Near {store.location.landmark}
              </p>
            )}
          </div>
          {store.location.googleMapsUrl && (
            <a
              href={store.location.googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="shrink-0 rounded-full bg-orange-600 px-4 py-2 text-xs font-bold text-white hover:bg-orange-700"
            >
              Directions
            </a>
          )}
        </section>

        <footer className="text-center font-mono text-[11px] text-stone-400">
          #MadeInSpeakMe • /s/{store.slug}
        </footer>
      </main>

      {/* Sticky Mobile CTA */}
      <div className="fixed bottom-0 inset-x-0 border-t border-gray-200 bg-white/95 backdrop-blur-md p-3 sm:hidden">
        <a
          href={waUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="shimmer-btn flex w-full items-center justify-center rounded-full bg-blue-600 py-3.5 text-sm font-bold text-white shadow-sm"
        >
          Order Fresh on WhatsApp
        </a>
      </div>
    </div>
  );
}
