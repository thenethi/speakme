"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import type { Storefront, TemplateId } from "@/types/storefront";

const TEMPLATE_META: Record<
  TemplateId,
  { label: string; fallbackImg: string }
> = {
  "kirana-fresh": {
    label: "Kirana Fresh",
    fallbackImg: "/images/kirana-hero.png",
  },
  "salon-luxe": {
    label: "Salon Luxe",
    fallbackImg: "/images/salon-hero.png",
  },
  "food-warm": {
    label: "Food Warm",
    fallbackImg: "/images/food-hero.png",
  },
  "service-pro": {
    label: "Service Pro",
    fallbackImg: "/images/service-hero.png",
  },
};

const ALL_TEMPLATES: TemplateId[] = [
  "kirana-fresh",
  "salon-luxe",
  "food-warm",
  "service-pro",
];

export function MyStoresClient({
  initialStores,
}: {
  initialStores: Storefront[];
}) {
  const [stores, setStores] = useState<Storefront[]>(initialStores);
  const [query, setQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState<"all" | TemplateId>("all");
  const [updatingSlug, setUpdatingSlug] = useState<string | null>(null);
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);

  const filteredStores = useMemo(() => {
    const q = query.trim().toLowerCase();
    return stores.filter((store) => {
      const matchesTheme =
        activeFilter === "all" || store.templateId === activeFilter;
      if (!matchesTheme) return false;
      if (!q) return true;
      return (
        store.business.name.toLowerCase().includes(q) ||
        store.business.category.toLowerCase().includes(q) ||
        store.slug.toLowerCase().includes(q) ||
        (store.location.landmark || "").toLowerCase().includes(q)
      );
    });
  }, [stores, query, activeFilter]);

  const totalServices = useMemo(
    () => stores.reduce((sum, s) => sum + s.services.length, 0),
    [stores]
  );

  const handleSwitchTemplate = async (slug: string, templateId: TemplateId) => {
    setUpdatingSlug(slug);
    try {
      const res = await fetch(`/api/stores/${encodeURIComponent(slug)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ templateId }),
      });
      if (res.ok) {
        const data = (await res.json()) as { store: Storefront };
        setStores((prev) =>
          prev.map((s) => (s.slug === slug ? data.store : s))
        );
      }
    } finally {
      setUpdatingSlug(null);
    }
  };

  const handleCopyLink = async (slug: string) => {
    try {
      const url = `${window.location.origin}/s/${slug}`;
      await navigator.clipboard.writeText(url);
      setCopiedSlug(slug);
      setTimeout(() => setCopiedSlug(null), 1800);
    } catch {
      // Ignore clipboard errors
    }
  };

  if (stores.length === 0) {
    return (
      <div className="rounded-3xl border border-gray-200 bg-gray-50 p-12 text-center">
        <p className="font-mono text-xs font-bold uppercase tracking-widest text-blue-600">
          GET STARTED
        </p>
        <h2 className="mt-2 text-2xl font-extrabold text-black">
          No shops created yet
        </h2>
        <p className="mt-2 text-sm text-gray-600 max-w-md mx-auto">
          Tap the mic, talk about your shop in any Indian language, and your
          first shop website will appear right here.
        </p>
        <Link
          href="/create"
          className="shimmer-btn mt-6 inline-flex items-center rounded-full bg-blue-600 px-7 py-3.5 text-sm font-bold text-white shadow-sm hover:bg-blue-700 transition-colors"
        >
          Create First Shop
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Quick Stats */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <div className="rounded-2xl border border-gray-200 bg-gray-50 p-4">
          <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-gray-500">
            LIVE SHOPS
          </p>
          <p className="mt-1 text-3xl font-extrabold text-black">
            {stores.length}
          </p>
        </div>
        <div className="rounded-2xl border border-gray-200 bg-gray-50 p-4">
          <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-gray-500">
            ITEMS &amp; SERVICES
          </p>
          <p className="mt-1 text-3xl font-extrabold text-black">
            {totalServices}
          </p>
        </div>
        <div className="rounded-2xl border border-blue-100 bg-blue-50/70 p-4 flex items-center justify-between gap-3">
          <div>
            <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-blue-600">
              READY TO SHARE
            </p>
            <p className="mt-1 text-sm font-bold text-black">Add another shop</p>
          </div>
          <Link
            href="/create"
            className="shimmer-btn shrink-0 rounded-full bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-700 transition-colors"
          >
            + New Shop
          </Link>
        </div>
      </section>

      {/* Search & Filter Bar */}
      <section className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 rounded-2xl border border-gray-200 bg-white p-3.5">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by shop name, area, or link..."
          className="flex-1 rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm text-black placeholder:text-gray-400 focus:border-blue-600 focus:bg-white focus:outline-none"
        />

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setActiveFilter("all")}
            className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
              activeFilter === "all"
                ? "bg-blue-600 text-white"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            }`}
          >
            All ({stores.length})
          </button>
          {ALL_TEMPLATES.map((tpl) => (
            <button
              key={tpl}
              type="button"
              onClick={() => setActiveFilter(tpl)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                activeFilter === tpl
                  ? "bg-blue-600 text-white"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
            >
              {TEMPLATE_META[tpl].label}
            </button>
          ))}
        </div>
      </section>

      {/* Stores Grid */}
      {filteredStores.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-gray-300 bg-white p-10 text-center text-sm text-gray-500">
          No shops match &ldquo;{query}&rdquo;. Try clearing your search or filter.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredStores.map((store) => {
            const meta =
              TEMPLATE_META[store.templateId] ?? TEMPLATE_META["kirana-fresh"];
            const thumb = store.media.shopPhotoUrl || meta.fallbackImg;

            return (
              <article
                key={store.id}
                className="shimmer-card rounded-3xl border border-gray-200 bg-white overflow-hidden flex flex-col justify-between shadow-xs"
              >
                {/* Visual Preview Header */}
                <div className="relative h-36 bg-gray-900 overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={thumb}
                    alt={store.business.name}
                    className="h-full w-full object-cover opacity-80"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
                  <div className="absolute top-3 left-3">
                    <span className="rounded-full bg-white px-2.5 py-1 text-[11px] font-bold text-blue-600">
                      {meta.label}
                    </span>
                  </div>
                  <div className="absolute bottom-3 left-4 right-4 text-white">
                    <h2 className="text-lg font-extrabold leading-tight truncate">
                      {store.business.name}
                    </h2>
                    <p className="font-mono text-[11px] text-white/80 truncate">
                      /s/{store.slug}
                    </p>
                  </div>
                </div>

                {/* Card Body */}
                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div>
                    {store.business.tagline && (
                      <p className="text-xs text-gray-600 line-clamp-2 leading-relaxed">
                        {store.business.tagline}
                      </p>
                    )}

                    <div className="mt-3 flex flex-wrap gap-2 text-[11px] font-medium text-gray-600">
                      <span className="rounded-full bg-gray-100 px-2.5 py-1">
                        {store.services.length} items
                      </span>
                      {store.contact.phone && (
                        <span className="rounded-full bg-gray-100 px-2.5 py-1">
                          {store.contact.phone}
                        </span>
                      )}
                      {store.location.landmark && (
                        <span className="rounded-full bg-gray-100 px-2.5 py-1">
                          {store.location.landmark}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Theme Switcher */}
                  <div className="pt-3 border-t border-gray-100 space-y-3">
                    <div>
                      <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-1.5">
                        Switch Design
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {ALL_TEMPLATES.map((tpl) => {
                          const active = store.templateId === tpl;
                          return (
                            <button
                              key={tpl}
                              type="button"
                              disabled={updatingSlug === store.slug}
                              onClick={() =>
                                void handleSwitchTemplate(store.slug, tpl)
                              }
                              className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                                active
                                  ? "bg-blue-600 text-white"
                                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                              }`}
                            >
                              {TEMPLATE_META[tpl].label}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => void handleCopyLink(store.slug)}
                        className="rounded-full border border-gray-200 bg-white px-3.5 py-1.5 text-xs font-bold text-black hover:border-blue-600 hover:text-blue-600 transition-colors cursor-pointer"
                      >
                        {copiedSlug === store.slug ? "Copied!" : "Copy Link"}
                      </button>

                      <div className="flex items-center gap-2">
                        <Link
                          href={`/s/${store.slug}/share`}
                          className="rounded-full border border-gray-200 bg-gray-50 px-3.5 py-1.5 text-xs font-bold text-black hover:border-blue-600 hover:text-blue-600 transition-colors"
                        >
                          Sticker &amp; QR
                        </Link>
                        <Link
                          href={`/s/${store.slug}`}
                          className="shimmer-btn rounded-full bg-blue-600 px-4 py-1.5 text-xs font-bold text-white hover:bg-blue-700 transition-colors"
                        >
                          View Live
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
