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

export function SalonLuxeTemplate({ store }: { store: Storefront }) {
  const waUrl = buildWhatsAppUrl(
    store,
    `Hi ${store.business.name}, I would like to book an appointment.`
  );
  const heroImage = store.media.shopPhotoUrl || "/images/salon-hero.png";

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

        <div className="relative mx-auto max-w-3xl px-5 pt-16 pb-12">
          <span className="inline-flex items-center rounded-full bg-white/15 px-3.5 py-1 text-xs font-semibold tracking-wide text-white backdrop-blur-sm">
            {store.business.category || "Beauty and Wellness"}
          </span>

          <h1 className="mt-4 text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
            {store.business.name}
          </h1>
          {store.business.tagline && (
            <p className="mt-3 text-base text-gray-200 max-w-xl leading-relaxed">
              {store.business.tagline}
            </p>
          )}

          <div className="mt-7 flex flex-wrap gap-3">
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="shimmer-btn inline-flex items-center justify-center rounded-full bg-blue-600 px-6 py-3.5 text-sm font-bold text-white shadow-md hover:bg-blue-700 transition-colors"
            >
              Book on WhatsApp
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

      <main className="mx-auto max-w-3xl px-5 py-9 space-y-8">
        {/* Service Menu */}
        <section className="rounded-3xl bg-white border border-rose-200/70 p-6">
          <div className="flex items-center justify-between border-b border-rose-100 pb-4 mb-4">
            <div>
              <h2 className="text-xl font-extrabold text-[#111110]">
                Service Menu
              </h2>
              <p className="text-xs text-stone-500 mt-0.5">
                Walk-ins and WhatsApp bookings welcome
              </p>
            </div>
            {store.operations.acceptsUPI && (
              <span className="rounded-full bg-rose-50 px-3 py-1 text-xs font-bold text-rose-800">
                UPI and Cash
              </span>
            )}
          </div>

          <div className="divide-y divide-rose-100/80">
            {store.services.map((service, idx) => (
              <div
                key={`${service.title}-${idx}`}
                className="py-4 first:pt-1 last:pb-1 flex items-start justify-between gap-4"
              >
                <div>
                  <h3 className="text-base font-bold text-[#111110]">
                    {service.title}
                  </h3>
                  <p className="mt-1 text-xs text-stone-500 leading-relaxed">
                    {service.description}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  {service.startingPriceINR != null ? (
                    <span className="text-base font-extrabold text-rose-700">
                      ₹{service.startingPriceINR}
                    </span>
                  ) : (
                    <span className="text-xs font-medium text-stone-400">
                      Ask price
                    </span>
                  )}
                  <a
                    href={buildWhatsAppUrl(
                      store,
                      `Hi ${store.business.name}, I would like to book: ${service.title}`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block mt-1 text-xs font-bold text-rose-600 hover:underline"
                  >
                    Book
                  </a>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Visit & Hours */}
        <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="rounded-2xl bg-white border border-rose-200/70 p-5">
            <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-rose-600">
              Studio Timings
            </p>
            <p className="mt-1.5 text-sm font-bold text-[#111110]">
              {store.operations.openingHours || "10:00 AM to 8:30 PM"}
            </p>
            {store.operations.weeklyOff && (
              <p className="text-xs text-stone-500 mt-1">
                Closed on {store.operations.weeklyOff}
              </p>
            )}
          </div>

          <div className="rounded-2xl bg-white border border-rose-200/70 p-5 flex items-start justify-between gap-3">
            <div>
              <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-rose-600">
                Address
              </p>
              <p className="mt-1.5 text-sm font-semibold text-[#111110]">
                {store.location.formattedAddress ||
                  store.location.landmark ||
                  "Visit our studio"}
              </p>
            </div>
            {store.location.googleMapsUrl && (
              <a
                href={store.location.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="shrink-0 rounded-full bg-rose-50 px-3.5 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-100"
              >
                Map
              </a>
            )}
          </div>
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
          Book on WhatsApp
        </a>
      </div>
    </div>
  );
}
