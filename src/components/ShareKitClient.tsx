"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import type { Storefront } from "@/types/storefront";
import {
  generateWhatsAppSticker,
  generatePrintableQrPoster,
  compressShopPhoto,
  type GeneratedSticker,
} from "@/lib/whatsapp-sticker";

export function ShareKitClient({ store: initialStore }: { store: Storefront }) {
  const [store, setStore] = useState<Storefront>(initialStore);
  const [origin, setOrigin] = useState("");
  const [sticker, setSticker] = useState<GeneratedSticker | null>(null);
  const [qrPosterUrl, setQrPosterUrl] = useState<string>("");
  const [copied, setCopied] = useState(false);
  const [shareStatus, setShareStatus] = useState<string | null>(null);
  const [isSavingPhoto, setIsSavingPhoto] = useState(false);

  useEffect(() => {
    const currentOrigin =
      typeof window !== "undefined" ? window.location.origin : "https://speakme.app";
    setOrigin(currentOrigin);

    let cancelled = false;
    const generateAssets = async () => {
      try {
        const [generatedSticker, poster] = await Promise.all([
          generateWhatsAppSticker(store, currentOrigin),
          generatePrintableQrPoster(store, currentOrigin),
        ]);
        if (!cancelled) {
          setSticker(generatedSticker);
          setQrPosterUrl(poster);
        }
      } catch {
        // Ignore generation errors if unmounted
      }
    };
    void generateAssets();
    return () => {
      cancelled = true;
    };
  }, [store]);

  const liveUrl = origin ? `${origin}/s/${store.slug}` : `/s/${store.slug}`;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(liveUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard errors
    }
  };

  const handleDownloadSticker = () => {
    if (!sticker) return;
    const a = document.createElement("a");
    a.href = sticker.dataUrl;
    a.download = `${store.slug}-whatsapp-sticker.webp`;
    a.click();
  };

  const handleShareToWhatsApp = async () => {
    setShareStatus(null);
    const shareText = `Visit ${store.business.name} online: ${liveUrl}`;

    if (sticker && typeof navigator !== "undefined" && navigator.share) {
      try {
        const file = new File(
          [sticker.blob],
          `${store.slug}-whatsapp-sticker.webp`,
          { type: "image/webp" }
        );
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({
            title: store.business.name,
            text: shareText,
            files: [file],
          });
          setShareStatus("Shared sticker successfully!");
          return;
        }
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") return;
      }
    }

    // Fallback: open WhatsApp share link with storefront URL
    window.open(
      `https://wa.me/?text=${encodeURIComponent(shareText)}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  const handleDownloadQr = () => {
    if (!qrPosterUrl) return;
    const a = document.createElement("a");
    a.href = qrPosterUrl;
    a.download = `${store.slug}-shop-qr.png`;
    a.click();
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsSavingPhoto(true);
    try {
      const compressed = await compressShopPhoto(file);
      const res = await fetch(`/api/stores/${encodeURIComponent(store.slug)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          media: {
            ...store.media,
            shopPhotoUrl: compressed,
          },
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as { store: Storefront };
        setStore(data.store);
      }
    } finally {
      setIsSavingPhoto(false);
    }
  };

  const sizeKb = sticker ? (sticker.sizeBytes / 1024).toFixed(1) : "0";

  return (
    <div className="min-h-screen bg-white text-black">
      {/* Top Bar */}
      <header className="border-b border-gray-200 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white text-sm font-extrabold">
              S
            </div>
            <span className="text-base font-extrabold text-black">SpeakMe</span>
          </Link>

          <div className="flex items-center gap-2">
            <Link
              href="/my-stores"
              className="rounded-full border border-gray-200 bg-white px-4 py-2 text-xs font-semibold text-gray-800 hover:border-blue-600 hover:text-blue-600"
            >
              My Shops
            </Link>
            <Link
              href={`/s/${store.slug}`}
              className="shimmer-btn rounded-full bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-700"
            >
              Open My Website
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 space-y-8">
        {/* Celebration Banner */}
        <section className="rounded-3xl border border-blue-100 bg-blue-600 p-6 sm:p-8 text-white shadow-sm">
          <span className="inline-flex items-center rounded-full bg-white/20 px-3 py-1 text-xs font-bold">
            Live and Ready to Share
          </span>
          <h1 className="mt-3 text-2xl sm:text-3xl font-extrabold tracking-tight">
            {store.business.name} is now online!
          </h1>
          <p className="mt-1.5 text-sm text-blue-50">
            Share your custom WhatsApp sticker with customers or print your counter QR code.
          </p>

          {/* Live Link Strip */}
          <div className="mt-5 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            <div className="flex-1 rounded-full bg-black/20 px-5 py-3 text-sm font-semibold text-white truncate">
              {liveUrl}
            </div>
            <button
              type="button"
              onClick={handleCopyLink}
              className="rounded-full bg-white px-5 py-3 text-xs font-bold text-blue-700 hover:bg-blue-50 cursor-pointer shrink-0"
            >
              {copied ? "Copied!" : "Copy Link"}
            </button>
            <Link
              href={`/s/${store.slug}`}
              className="rounded-full bg-black px-5 py-3 text-center text-xs font-bold text-white hover:bg-gray-900 shrink-0"
            >
              Open My Website
            </Link>
          </div>
        </section>

        {/* Sticker + QR Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* WhatsApp Sticker Card */}
          <section className="rounded-3xl border border-stone-200 bg-white p-6 shadow-xs flex flex-col justify-between gap-5">
            <div>
              <div className="flex items-center justify-between gap-2 mb-1">
                <h2 className="text-lg font-bold text-stone-900">
                  WhatsApp Sticker
                </h2>
                {sticker && (
                  <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700">
                    {sticker.width}×{sticker.height} WebP • {sizeKb} KB ✓
                  </span>
                )}
              </div>
              <p className="text-xs text-stone-500">
                WhatsApp-compliant static WebP sticker (&lt; 100 KB) with your shop name, CTA, and scannable QR.
              </p>

              <div className="mt-5 flex items-center justify-center rounded-2xl bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:16px_16px] border border-stone-100 p-6">
                {sticker ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={sticker.dataUrl}
                    alt={`${store.business.name} WhatsApp Sticker`}
                    width={240}
                    height={240}
                    className="h-60 w-60 object-contain drop-shadow-md"
                  />
                ) : (
                  <div className="h-60 w-60 flex items-center justify-center text-xs text-stone-400">
                    Generating 512×512 WebP sticker...
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-2.5">
              {shareStatus && (
                <p className="text-xs font-semibold text-emerald-700 text-center">
                  {shareStatus}
                </p>
              )}
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={handleDownloadSticker}
                  disabled={!sticker}
                  className="rounded-full border border-gray-200 bg-white py-3 text-xs font-bold text-black hover:border-blue-600 hover:text-blue-600 cursor-pointer disabled:opacity-50"
                >
                  Download .webp
                </button>
                <button
                  type="button"
                  onClick={() => void handleShareToWhatsApp()}
                  disabled={!sticker}
                  className="shimmer-btn rounded-full bg-blue-600 py-3 text-xs font-bold text-white hover:bg-blue-700 cursor-pointer disabled:opacity-50"
                >
                  Share to WhatsApp
                </button>
              </div>
            </div>
          </section>

          {/* Printable Counter QR + Shopfront Photo */}
          <div className="flex flex-col gap-6">
            {/* Printable QR Poster */}
            <section className="rounded-3xl border border-stone-200 bg-white p-6 shadow-xs flex flex-col justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-stone-900">
                  Printable Counter QR Code
                </h2>
                <p className="text-xs text-stone-500 mt-0.5">
                  Print and place at your shop counter so walk-in customers can save your digital storefront.
                </p>
              </div>

              <div className="flex items-center justify-center rounded-2xl bg-stone-50 border border-stone-100 p-4">
                {qrPosterUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={qrPosterUrl}
                    alt={`${store.business.name} Printable QR`}
                    className="h-56 w-auto rounded-xl border border-stone-200 shadow-xs"
                  />
                ) : (
                  <div className="h-56 flex items-center justify-center text-xs text-stone-400">
                    Generating printable QR...
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={handleDownloadQr}
                disabled={!qrPosterUrl}
                className="w-full rounded-full bg-blue-600 py-3 text-xs font-bold text-white hover:bg-blue-700 cursor-pointer disabled:opacity-50"
              >
                Download Printable QR Poster (.png)
              </button>
            </section>

            {/* Optional 1-Tap Camera Snap */}
            <section className="rounded-3xl border border-stone-200 bg-white p-5 shadow-xs">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-bold text-stone-900">
                    Optional: Add Shopfront Photo
                  </h3>
                  <p className="text-xs text-stone-500 mt-0.5">
                    Snap a quick photo of your shop banner or counter.
                  </p>
                </div>
                <label className="shrink-0 rounded-full bg-blue-50 border border-blue-100 px-4 py-2 text-xs font-bold text-blue-700 hover:bg-blue-100 cursor-pointer">
                  {isSavingPhoto ? "Saving..." : "Camera / Upload"}
                  <input
                    type="file"
                    accept="image/*"
                    capture="environment"
                    onChange={(e) => void handlePhotoUpload(e)}
                    className="hidden"
                  />
                </label>
              </div>

              {store.media.shopPhotoUrl && (
                <div className="mt-3 rounded-2xl overflow-hidden border border-stone-200">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={store.media.shopPhotoUrl}
                    alt={`${store.business.name} shopfront`}
                    className="w-full h-36 object-cover"
                  />
                </div>
              )}
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
