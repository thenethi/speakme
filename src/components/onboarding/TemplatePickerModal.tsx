"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import type { DraftStorefront } from "@/app/api/gemini/extract/route";
import type { Storefront, TemplateId } from "@/types/storefront";

interface TemplatePickerModalProps {
  draft: DraftStorefront;
  onSelectTemplate: (templateId: TemplateId) => void;
  onClose: () => void;
}

const TEMPLATE_OPTIONS: Array<{
  id: TemplateId;
  name: string;
  subtitle: string;
  img: string;
}> = [
  {
    id: "kirana-fresh",
    name: "Kirana Fresh",
    subtitle: "Clean product grid with Home Delivery and UPI tags",
    img: "/images/kirana-hero.png",
  },
  {
    id: "salon-luxe",
    name: "Salon Luxe",
    subtitle: "Service price menu with quick WhatsApp booking",
    img: "/images/salon-hero.png",
  },
  {
    id: "food-warm",
    name: "Food Warm",
    subtitle: "Menu cards with shop timings and fresh order button",
    img: "/images/food-hero.png",
  },
  {
    id: "service-pro",
    name: "Service Pro",
    subtitle: "Simple list with Call Now and Directions at the bottom",
    img: "/images/service-hero.png",
  },
];

export function TemplatePickerModal({
  draft,
  onSelectTemplate,
  onClose,
}: TemplatePickerModalProps) {
  const router = useRouter();
  const [phoneDigits, setPhoneDigits] = useState(
    draft.contact.phone.replace(/^\+91/, "").replace(/\D/g, "").slice(0, 10)
  );
  const [slugInput, setSlugInput] = useState("");
  const [slugStatus, setSlugStatus] = useState<{
    checking: boolean;
    available: boolean;
    suggestedSlug: string;
  }>({ checking: true, available: true, suggestedSlug: "" });
  const [isPublishing, setIsPublishing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Initial slug suggestion from business name + area/landmark
  useEffect(() => {
    let cancelled = false;
    const checkInitial = async () => {
      try {
        const res = await fetch("/api/slugs/check", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            businessName: draft.business.name,
            area: draft.location.area || draft.location.landmark || "",
          }),
        });
        const data = (await res.json()) as {
          slug?: string;
          available?: boolean;
          suggestedSlug?: string;
        };
        if (!cancelled && data.suggestedSlug) {
          setSlugInput(data.suggestedSlug);
          setSlugStatus({
            checking: false,
            available: true,
            suggestedSlug: data.suggestedSlug,
          });
        }
      } catch {
        if (!cancelled) {
          setSlugStatus((prev) => ({ ...prev, checking: false }));
        }
      }
    };
    void checkInitial();
    return () => {
      cancelled = true;
    };
  }, [draft.business.name, draft.location.area, draft.location.landmark]);

  const handleCheckCustomSlug = async (val: string) => {
    setSlugInput(val);
    if (!val.trim()) return;
    setSlugStatus((prev) => ({ ...prev, checking: true }));
    try {
      const res = await fetch("/api/slugs/check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug: val }),
      });
      const data = (await res.json()) as {
        available?: boolean;
        suggestedSlug?: string;
      };
      setSlugStatus({
        checking: false,
        available: Boolean(data.available),
        suggestedSlug: data.suggestedSlug || val,
      });
    } catch {
      setSlugStatus((prev) => ({ ...prev, checking: false }));
    }
  };

  const handlePublish = async () => {
    setIsPublishing(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/stores", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug: slugInput.trim() || undefined,
          templateId: draft.templateId,
          language: draft.language,
          business: draft.business,
          location: {
            formattedAddress: draft.location.formattedAddress,
            lat: draft.location.lat,
            lng: draft.location.lng,
            landmark: draft.location.landmark,
            googleMapsUrl: draft.location.googleMapsUrl,
            serviceRadiusKm: draft.location.serviceRadiusKm,
          },
          services: draft.services,
          contact: {
            ...draft.contact,
            phone: phoneDigits ? `+91${phoneDigits}` : draft.contact.phone,
            whatsappNumber: phoneDigits
              ? `+91${phoneDigits}`
              : draft.contact.whatsappNumber || draft.contact.phone,
          },
          operations: draft.operations,
          media: {},
          seo: draft.seo,
        }),
      });
      const data = (await res.json()) as { store?: Storefront; error?: string };
      if (!res.ok || !data.store) {
        throw new Error(data.error || "Could not publish storefront.");
      }

      try {
        sessionStorage.removeItem("speakme_draft");
      } catch {
        // Ignore
      }

      router.push(`/s/${data.store.slug}/share`);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Failed to publish storefront."
      );
      setIsPublishing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="w-full max-w-2xl rounded-3xl bg-white shadow-2xl border border-stone-200 overflow-hidden my-auto">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-stone-100 px-6 py-4">
          <div>
            <h2 className="text-lg font-bold text-stone-900">
              Pick Your Storefront Template
            </h2>
            <p className="text-xs text-stone-500">
              Publishing{" "}
              <span className="font-semibold text-stone-800">
                {draft.business.name}
              </span>{" "}
              • You can switch themes anytime
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-2 text-stone-400 hover:bg-stone-100 hover:text-stone-700 cursor-pointer"
            aria-label="Close modal"
          >
            ✕
          </button>
        </div>

        {/* 4 Template Cards */}
        <div className="p-6 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {TEMPLATE_OPTIONS.map((tpl) => {
              const selected = draft.templateId === tpl.id;
              return (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => onSelectTemplate(tpl.id)}
                  className={`text-left rounded-2xl border p-3 transition-all cursor-pointer ${
                    selected
                      ? "border-blue-600 ring-2 ring-blue-600 bg-blue-50/40"
                      : "border-gray-200 hover:border-blue-400 bg-white"
                  }`}
                >
                  <div className="relative h-24 rounded-xl overflow-hidden bg-gray-900 mb-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={tpl.img}
                      alt={tpl.name}
                      className="h-full w-full object-cover opacity-80"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />
                    {selected && (
                      <span className="absolute top-2 right-2 rounded-full bg-blue-600 px-2.5 py-0.5 text-[10px] font-bold text-white">
                        Selected
                      </span>
                    )}
                    <div className="absolute bottom-2 left-3 right-3 text-white">
                      <p className="text-sm font-bold truncate">
                        {draft.business.name}
                      </p>
                    </div>
                  </div>
                  <p className="text-sm font-bold text-black">{tpl.name}</p>
                  <p className="text-[11px] text-gray-600 mt-0.5">
                    {tpl.subtitle}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Mobile / WhatsApp Number */}
          <div className="rounded-2xl bg-stone-50 border border-stone-200 p-4 space-y-2">
            <label
              htmlFor="modal-phone-input"
              className="block text-xs font-bold uppercase tracking-wider text-stone-500"
            >
              Mobile / WhatsApp Number
            </label>
            <div className="flex items-center rounded-xl border border-stone-200 bg-white px-3 py-2 focus-within:border-orange-400">
              <span className="text-xs font-bold text-stone-500 pr-2 border-r border-stone-200 select-none">
                +91
              </span>
              <input
                id="modal-phone-input"
                type="tel"
                inputMode="numeric"
                maxLength={10}
                value={phoneDigits}
                onChange={(e) =>
                  setPhoneDigits(e.target.value.replace(/\D/g, "").slice(0, 10))
                }
                placeholder="98765 43210"
                className="flex-1 bg-transparent pl-2.5 text-sm font-semibold text-stone-900 placeholder:text-stone-400 focus:outline-none"
              />
            </div>
            <p className="text-[11px] text-stone-500">
              Used for your storefront&apos;s Call Now &amp; WhatsApp Order buttons.
            </p>
          </div>

          {/* Unique URL Slug Picker */}
          <div className="rounded-2xl bg-stone-50 border border-stone-200 p-4 space-y-2">
            <label
              htmlFor="slug-input"
              className="block text-xs font-bold uppercase tracking-wider text-stone-500"
            >
              Your Unique Storefront Link
            </label>
            <div className="flex items-center rounded-xl border border-stone-200 bg-white px-3 py-2 focus-within:border-orange-400">
              <span className="text-xs font-medium text-stone-400 select-none">
                /s/
              </span>
              <input
                id="slug-input"
                type="text"
                value={slugInput}
                onChange={(e) => void handleCheckCustomSlug(e.target.value)}
                placeholder="ramesh-kirana-kukatpally"
                className="flex-1 bg-transparent text-sm font-semibold text-stone-900 focus:outline-none ml-0.5"
              />
            </div>
            <p className="text-[11px] text-stone-500">
              {slugStatus.checking ? (
                "Checking availability..."
              ) : slugStatus.available ? (
                <span className="text-emerald-700 font-semibold">
                  ✓ Available! Guaranteed unique via atomic SQLite lock.
                </span>
              ) : (
                <span className="text-amber-700 font-medium">
                  Already taken, so it will publish cleanly as{" "}
                  <button
                    type="button"
                    onClick={() => setSlugInput(slugStatus.suggestedSlug)}
                    className="underline font-bold cursor-pointer"
                  >
                    /s/{slugStatus.suggestedSlug}
                  </button>
                </span>
              )}
            </p>
          </div>

          {errorMsg && (
            <div className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs text-red-700">
              {errorMsg}
            </div>
          )}

          {/* Publish Action */}
          <div className="flex items-center justify-end gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              disabled={isPublishing}
              className="rounded-xl border border-stone-200 px-4 py-2.5 text-xs font-semibold text-stone-600 hover:bg-stone-50 cursor-pointer"
            >
              Back
            </button>
            <button
              type="button"
              onClick={handlePublish}
              disabled={isPublishing}
              className="shimmer-btn rounded-full bg-blue-600 px-6 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-blue-700 transition-colors cursor-pointer disabled:opacity-60"
            >
              {isPublishing ? "Publishing..." : "Publish Live Shop"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
