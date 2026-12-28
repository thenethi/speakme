"use client";

import type { DraftStorefront } from "@/app/api/gemini/extract/route";
import type { TemplateId } from "@/types/storefront";

interface StorefrontPreviewCardProps {
  draft: DraftStorefront;
  readyToPublish: boolean;
  onReset: () => void;
  onOpenPublish: () => void;
}

const TEMPLATE_LABELS: Record<TemplateId, string> = {
  "kirana-fresh": "Kirana Fresh",
  "salon-luxe": "Salon Luxe",
  "food-warm": "Food Warm",
  "service-pro": "Service Pro",
};

export function StorefrontPreviewCard({
  draft,
  readyToPublish,
  onReset,
  onOpenPublish,
}: StorefrontPreviewCardProps) {
  const themeLabel = TEMPLATE_LABELS[draft.templateId] ?? "Kirana Fresh";

  const checkpoints = [
    Boolean(draft.business.name),
    Boolean(draft.business.category),
    draft.services.length > 0,
    Boolean(draft.location.formattedAddress || draft.location.landmark),
    Boolean(draft.contact.phone || draft.operations.openingHours),
  ];
  const completedCount = checkpoints.filter(Boolean).length;
  const progressPct = Math.round((completedCount / checkpoints.length) * 100);

  return (
    <section className="rounded-3xl border border-gray-200 bg-white shadow-xs overflow-hidden">
      {/* Progress Header */}
      <div className="flex items-center justify-between gap-3 border-b border-gray-100 px-5 py-3.5 bg-gray-50">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-2.5 w-2.5 rounded-full bg-blue-600 animate-pulse" />
          <span className="text-xs font-bold uppercase tracking-wider text-gray-600">
            Live Shop Preview
          </span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs font-semibold text-gray-500">
            {progressPct}% ready
          </span>
          {completedCount > 0 && (
            <button
              type="button"
              onClick={onReset}
              className="text-xs font-semibold text-gray-400 hover:text-black transition-colors cursor-pointer"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Progress Bar */}
      <div className="h-1 w-full bg-gray-100">
        <div
          className="h-full bg-blue-600 transition-all duration-500"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {/* Hero Banner */}
      <div className="bg-blue-600 px-5 py-6 text-white">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <span className="inline-flex items-center rounded-full bg-white/20 px-3 py-1 text-xs font-semibold">
            {draft.business.category || "Your Business Type"}
          </span>
          <span className="inline-flex items-center rounded-full bg-black/20 px-2.5 py-1 text-[11px] font-semibold">
            Design: {themeLabel}
          </span>
        </div>

        <h2 className="text-2xl font-extrabold tracking-tight">
          {draft.business.name || "Your Shop Name"}
        </h2>
        <p className="mt-1.5 text-sm text-blue-50 leading-relaxed">
          {draft.business.tagline ||
            "Talk about your shop and we will fill your tagline and items automatically."}
        </p>
      </div>

      {/* Card Body */}
      <div className="p-5 space-y-5">
        {/* Location Block */}
        <div className="rounded-2xl bg-gray-50 p-3.5 border border-gray-200">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <p className="text-[11px] font-bold uppercase tracking-wider text-gray-400">
                Shop Location
              </p>
              <p className="text-sm font-semibold text-black">
                {draft.location.formattedAddress ||
                  draft.location.landmark ||
                  "Tap Capture Location or mention your area"}
              </p>
              {draft.location.landmark && draft.location.formattedAddress && (
                <p className="text-xs text-gray-500">
                  Landmark: {draft.location.landmark}
                </p>
              )}
            </div>
            {draft.location.googleMapsUrl && (
              <a
                href={draft.location.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="shrink-0 rounded-full bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-700 hover:bg-blue-100"
              >
                Map
              </a>
            )}
          </div>
        </div>

        {/* Services Block */}
        <div>
          <div className="flex items-center justify-between mb-2.5">
            <p className="text-xs font-bold uppercase tracking-wider text-gray-400">
              Items &amp; Services ({draft.services.length})
            </p>
            {draft.services.length > 0 && (
              <span className="text-[11px] font-bold text-blue-600">
                Auto-filled
              </span>
            )}
          </div>

          {draft.services.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-gray-200 p-4 text-center text-xs text-gray-400">
              Say your shop type (like kirana, salon, or tiffin) to fill your
              list automatically.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {draft.services.map((service, idx) => (
                <div
                  key={`${service.title}-${idx}`}
                  className="rounded-2xl border border-gray-200 bg-gray-50 p-3 flex flex-col justify-between gap-1.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-bold text-black leading-snug">
                      {service.title}
                    </h3>
                    {service.startingPriceINR != null && (
                      <span className="shrink-0 text-xs font-extrabold text-blue-600">
                        ₹{service.startingPriceINR}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-gray-600 leading-relaxed">
                    {service.description}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Operations & Contact Pills */}
        <div className="flex flex-wrap gap-2 pt-1">
          {draft.operations.openingHours && (
            <span className="inline-flex items-center rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-700">
              Hours: {draft.operations.openingHours}
            </span>
          )}
          {draft.operations.weeklyOff && (
            <span className="inline-flex items-center rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-700">
              Off: {draft.operations.weeklyOff}
            </span>
          )}
          {draft.operations.homeDelivery && (
            <span className="inline-flex items-center rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
              Home Delivery
            </span>
          )}
          {draft.operations.acceptsUPI && (
            <span className="inline-flex items-center rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
              UPI Accepted
            </span>
          )}
          {draft.contact.phone && (
            <span className="inline-flex items-center rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-black">
              {draft.contact.phone}
            </span>
          )}
        </div>

        {/* Publish CTA Banner */}
        {draft.business.name && (
          <div className="rounded-2xl bg-blue-50 border border-blue-100 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-sm font-bold text-black">
                {readyToPublish
                  ? "Your shop is ready to publish!"
                  : "Looking good! Ready to pick a design?"}
              </p>
              <p className="text-xs text-gray-600 mt-0.5">
                Choose from 4 designs and publish your live shop link.
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenPublish}
              className="shimmer-btn inline-flex items-center justify-center rounded-full bg-blue-600 px-5 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-blue-700 transition-colors cursor-pointer shrink-0"
            >
              Pick Design &amp; Publish
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
