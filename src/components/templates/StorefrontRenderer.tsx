import Link from "next/link";
import type { Storefront } from "@/types/storefront";
import { KiranaFreshTemplate } from "./KiranaFreshTemplate";
import { SalonLuxeTemplate } from "./SalonLuxeTemplate";
import { FoodWarmTemplate } from "./FoodWarmTemplate";
import { ServiceProTemplate } from "./ServiceProTemplate";

export function StorefrontRenderer({ store }: { store: Storefront }) {
  const renderTemplate = () => {
    switch (store.templateId) {
      case "salon-luxe":
        return <SalonLuxeTemplate store={store} />;
      case "food-warm":
        return <FoodWarmTemplate store={store} />;
      case "service-pro":
        return <ServiceProTemplate store={store} />;
      case "kirana-fresh":
      default:
        return <KiranaFreshTemplate store={store} />;
    }
  };

  return (
    <div className="relative">
      <div className="fixed top-3 right-3 z-30 flex items-center gap-2">
        <Link
          href="/my-stores"
          className="rounded-full bg-black/55 px-3.5 py-1.5 text-xs font-semibold text-white backdrop-blur-md hover:bg-black/75 transition-colors"
        >
          My Shops
        </Link>
        <Link
          href={`/s/${store.slug}/share`}
          className="rounded-full bg-white/95 px-3.5 py-1.5 text-xs font-bold text-[#111110] shadow-sm hover:bg-white transition-colors"
        >
          Sticker &amp; QR
        </Link>
      </div>

      {renderTemplate()}
    </div>
  );
}
