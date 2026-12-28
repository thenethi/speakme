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

export function ServiceProTemplate({ store }: { store: Storefront }) {
  const waUrl = buildWhatsAppUrl(
    store,
    `Hi ${store.business.name}, I need help with a service.`
  );
  const heroImage = store.media.shopPhotoUrl || "/images/service-hero.png";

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

        <div className="relative mx-auto max-w-3xl px-5 pt-16 pb-11">
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-white backdrop-blur-sm">
              {store.business.category || "Local Services"}
            </span>
            {store.operations.acceptsUPI && (
              <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-medium text-gray-200">
                UPI and Cash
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

          <div className="mt-7 flex flex-wrap gap-3">
            {store.contact.phone && (
              <a
                href={`tel:${store.contact.phone}`}
                className="shimmer-btn inline-flex items-center justify-center rounded-full bg-blue-600 px-6 py-3.5 text-sm font-bold text-white shadow-md hover:bg-blue-700 transition-colors"
              >
                Call Now
              </a>
            )}
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center rounded-full bg-white px-6 py-3.5 text-sm font-bold text-slate-900 hover:bg-slate-100 transition-colors"
            >
              WhatsApp Us
            </a>
            {store.location.googleMapsUrl && (
              <a
                href={store.location.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center rounded-full border border-white/25 bg-white/10 px-5 py-3.5 text-sm font-semibold text-white hover:bg-white/20 transition-colors"
              >
                Directions
              </a>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-5 py-8 space-y-8">
        {/* Services List */}
        <section>
          <h2 className="text-xl font-extrabold text-slate-900 mb-4">
            Our Services
          </h2>
          <div className="space-y-3">
            {store.services.map((service, idx) => (
              <div
                key={`${service.title}-${idx}`}
                className="shimmer-card rounded-2xl bg-white border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    {service.title}
                  </h3>
                  <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                    {service.description}
                  </p>
                </div>
                <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0">
                  {service.startingPriceINR != null && (
                    <span className="rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-bold text-indigo-700">
                      From ₹{service.startingPriceINR}
                    </span>
                  )}
                  <a
                    href={buildWhatsAppUrl(
                      store,
                      `Hi ${store.business.name}, I would like a price for: ${service.title}`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-bold text-indigo-700 hover:underline"
                  >
                    Ask Price
                  </a>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Working Hours & Location */}
        <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="rounded-2xl bg-white border border-slate-200 p-5">
            <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-indigo-600">
              Working Hours
            </p>
            <p className="mt-1.5 text-sm font-bold text-slate-900">
              {store.operations.openingHours || "9:30 AM to 8:30 PM"}
            </p>
            {store.operations.weeklyOff && (
              <p className="text-xs text-slate-500 mt-1">
                Closed on {store.operations.weeklyOff}
              </p>
            )}
          </div>

          <div className="rounded-2xl bg-white border border-slate-200 p-5">
            <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-indigo-600">
              Shop Location
            </p>
            <p className="mt-1.5 text-sm font-semibold text-slate-900">
              {store.location.formattedAddress ||
                store.location.landmark ||
                "Local Service Area"}
            </p>
            {store.location.landmark && store.location.formattedAddress && (
              <p className="text-xs text-slate-500 mt-0.5">
                Near {store.location.landmark}
              </p>
            )}
          </div>
        </section>

        <footer className="text-center font-mono text-[11px] text-slate-400">
          #MadeInSpeakMe • /s/{store.slug}
        </footer>
      </main>

      {/* Pinned Call + Directions Bar */}
      <div className="fixed bottom-0 inset-x-0 border-t border-gray-200 bg-white/95 backdrop-blur-md p-3">
        <div className="mx-auto max-w-3xl grid grid-cols-2 gap-2.5">
          <a
            href={store.contact.phone ? `tel:${store.contact.phone}` : waUrl}
            className="shimmer-btn flex items-center justify-center rounded-full bg-blue-600 py-3 text-sm font-bold text-white hover:bg-blue-700"
          >
            Call Now
          </a>
          <a
            href={store.location.googleMapsUrl || waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center rounded-full bg-black py-3 text-sm font-bold text-white hover:bg-gray-900"
          >
            Get Directions
          </a>
        </div>
      </div>
    </div>
  );
}
