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

export function KiranaFreshTemplate({ store }: { store: Storefront }) {
  const waUrl = buildWhatsAppUrl(
    store,
    `Namaste ${store.business.name}, I would like to place an order.`
  );
  const heroImage = store.media.shopPhotoUrl || "/images/kirana-hero.png";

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
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold backdrop-blur-sm">
              {store.business.category || "Kirana and Daily Needs"}
            </span>
            {store.operations.homeDelivery && (
              <span className="rounded-full bg-blue-600 px-3 py-1 text-xs font-bold text-white">
                Home Delivery Available
              </span>
            )}
            {store.operations.acceptsUPI && (
              <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-medium">
                UPI Accepted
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
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="shimmer-btn inline-flex items-center justify-center rounded-full bg-blue-600 px-6 py-3.5 text-sm font-bold text-white shadow-md hover:bg-blue-700 transition-colors"
            >
              Order on WhatsApp
            </a>
            {store.contact.phone && (
              <a
                href={`tel:${store.contact.phone}`}
                className="inline-flex items-center justify-center rounded-full border border-white/25 bg-white/10 px-5 py-3.5 text-sm font-semibold text-white backdrop-blur-sm hover:bg-white/20 transition-colors"
              >
                Call {store.contact.phone}
              </a>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-5 py-8 space-y-8">
        {/* Quick Info Bento */}
        <section className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div className="rounded-2xl bg-white border border-stone-900/10 p-4">
            <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-emerald-700">
              Shop Timings
            </p>
            <p className="mt-1.5 text-sm font-bold text-[#111110]">
              {store.operations.openingHours || "Open Daily, 7:00 AM to 10:00 PM"}
            </p>
            {store.operations.weeklyOff && (
              <p className="text-xs text-stone-500 mt-0.5">
                Closed on {store.operations.weeklyOff}
              </p>
            )}
          </div>

          <div className="rounded-2xl bg-white border border-stone-900/10 p-4 flex items-start justify-between gap-3">
            <div>
              <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-emerald-700">
                Shop Address
              </p>
              <p className="mt-1.5 text-sm font-semibold text-[#111110]">
                {store.location.formattedAddress ||
                  store.location.landmark ||
                  "Local Neighborhood Store"}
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
                className="shrink-0 rounded-full bg-emerald-50 px-3.5 py-1.5 text-xs font-bold text-emerald-800 hover:bg-emerald-100"
              >
                Map
              </a>
            )}
          </div>
        </section>

        {/* Product Grid */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-extrabold text-[#111110]">
              Available Items
            </h2>
            <span className="font-mono text-xs font-bold text-emerald-800 bg-emerald-100 px-2.5 py-1 rounded-full">
              {store.services.length} items
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {store.services.map((item, idx) => (
              <div
                key={`${item.title}-${idx}`}
                className="shimmer-card rounded-2xl bg-white border border-stone-900/10 p-4 flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-base font-bold text-[#111110]">
                      {item.title}
                    </h3>
                    {item.startingPriceINR != null && (
                      <span className="shrink-0 rounded-lg bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-800">
                        From ₹{item.startingPriceINR}
                      </span>
                    )}
                  </div>
                  <p className="mt-1.5 text-xs text-stone-600 leading-relaxed">
                    {item.description}
                  </p>
                </div>
                <div className="flex items-center justify-between pt-2.5 border-t border-stone-100">
                  <span className="text-[11px] font-semibold text-emerald-700">
                    In Stock
                  </span>
                  <a
                    href={buildWhatsAppUrl(
                      store,
                      `Hi ${store.business.name}, I want to order: ${item.title}`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-bold text-emerald-800 hover:underline"
                  >
                    Order now
                  </a>
                </div>
              </div>
            ))}
          </div>
        </section>

        <footer className="text-center font-mono text-[11px] text-stone-400 pt-4">
          #MadeInSpeakMe • /s/{store.slug}
        </footer>
      </main>

      {/* Sticky Mobile WhatsApp Bar */}
      <div className="fixed bottom-0 inset-x-0 border-t border-gray-200 bg-white/95 backdrop-blur-md p-3 sm:hidden">
        <a
          href={waUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="shimmer-btn flex w-full items-center justify-center rounded-full bg-blue-600 py-3.5 text-sm font-bold text-white shadow-sm"
        >
          Order on WhatsApp
        </a>
      </div>
    </div>
  );
}
