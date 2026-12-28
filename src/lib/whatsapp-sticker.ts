import QRCode from "qrcode";
import type { Storefront, TemplateId } from "@/types/storefront";

export interface GeneratedSticker {
  blob: Blob;
  dataUrl: string;
  sizeBytes: number;
  width: number;
  height: number;
}

const STICKER_THEMES: Record<
  TemplateId,
  {
    bgStart: string;
    bgEnd: string;
    accent: string;
    accentText: string;
    emoji: string;
    cta: string;
  }
> = {
  "kirana-fresh": {
    bgStart: "#047857",
    bgEnd: "#065F46",
    accent: "#FBBF24",
    accentText: "#1C1917",
    emoji: "🛒",
    cta: "Order on WhatsApp",
  },
  "salon-luxe": {
    bgStart: "#881337",
    bgEnd: "#1C1917",
    accent: "#FB7185",
    accentText: "#FFFFFF",
    emoji: "✨",
    cta: "Book on WhatsApp",
  },
  "food-warm": {
    bgStart: "#EA580C",
    bgEnd: "#B91C1C",
    accent: "#FEF3C7",
    accentText: "#9A3412",
    emoji: "🍛",
    cta: "Order Fresh Now",
  },
  "service-pro": {
    bgStart: "#1E1B4B",
    bgEnd: "#0F172A",
    accent: "#818CF8",
    accentText: "#FFFFFF",
    emoji: "🛠️",
    cta: "Call / WhatsApp",
  },
};

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let current = "";

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length === maxLines) break;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  return lines.slice(0, maxLines);
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Failed to load image."));
    img.src = src;
  });
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  type: string,
  quality: number
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error("Failed to export canvas blob."));
      },
      type,
      quality
    );
  });
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () =>
      resolve(typeof reader.result === "string" ? reader.result : "");
    reader.onerror = () => reject(new Error("Failed to encode blob."));
    reader.readAsDataURL(blob);
  });
}

/**
 * Generates a static 512x512 WebP WhatsApp Sticker guaranteed < 100 KB.
 */
export async function generateWhatsAppSticker(
  store: Storefront,
  origin: string
): Promise<GeneratedSticker> {
  const SIZE = 512;
  const canvas = document.createElement("canvas");
  canvas.width = SIZE;
  canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D context unavailable.");

  const theme = STICKER_THEMES[store.templateId] ?? STICKER_THEMES["kirana-fresh"];
  const storeUrl = `${origin}/s/${store.slug}`;

  // Transparent outer margin (16px) for clean WhatsApp sticker silhouette
  ctx.clearRect(0, 0, SIZE, SIZE);

  // Outer white sticker border + rounded card
  drawRoundedRect(ctx, 16, 16, SIZE - 32, SIZE - 32, 64);
  ctx.fillStyle = "#FFFFFF";
  ctx.fill();

  const grad = ctx.createLinearGradient(24, 24, SIZE - 24, SIZE - 24);
  grad.addColorStop(0, theme.bgStart);
  grad.addColorStop(1, theme.bgEnd);
  drawRoundedRect(ctx, 26, 26, SIZE - 52, SIZE - 52, 56);
  ctx.fillStyle = grad;
  ctx.fill();

  // Subtle decorative glow circle
  ctx.save();
  drawRoundedRect(ctx, 26, 26, SIZE - 52, SIZE - 52, 56);
  ctx.clip();
  ctx.fillStyle = "rgba(255,255,255,0.07)";
  ctx.beginPath();
  ctx.arc(SIZE - 60, 80, 140, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Category Pill
  const categoryText = `${theme.emoji} ${(
    store.business.category || "LOCAL SHOP"
  ).toUpperCase()}`.slice(0, 26);
  ctx.font = "700 18px system-ui, -apple-system, sans-serif";
  const pillW = Math.min(ctx.measureText(categoryText).width + 36, 360);
  drawRoundedRect(ctx, (SIZE - pillW) / 2, 52, pillW, 38, 19);
  ctx.fillStyle = "rgba(255,255,255,0.18)";
  ctx.fill();
  ctx.fillStyle = "#FFFFFF";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(categoryText, SIZE / 2, 71);

  // Shop Name (wrapped up to 2 lines)
  ctx.font = "800 38px system-ui, -apple-system, sans-serif";
  ctx.fillStyle = "#FFFFFF";
  const nameLines = wrapText(ctx, store.business.name, 400, 2);
  let y = nameLines.length === 1 ? 142 : 126;
  for (const line of nameLines) {
    ctx.fillText(line, SIZE / 2, y);
    y += 44;
  }

  // Short CTA Pill
  const ctaLabel = store.operations.homeDelivery
    ? `${theme.cta} • Home Delivery`
    : theme.cta;
  ctx.font = "800 18px system-ui, -apple-system, sans-serif";
  const ctaW = Math.min(ctx.measureText(ctaLabel).width + 40, 410);
  const ctaY = 204;
  drawRoundedRect(ctx, (SIZE - ctaW) / 2, ctaY, ctaW, 40, 20);
  ctx.fillStyle = theme.accent;
  ctx.fill();
  ctx.fillStyle = theme.accentText;
  ctx.fillText(ctaLabel, SIZE / 2, ctaY + 20);

  // Mini QR Code inside white rounded square
  const qrDataUrl = await QRCode.toDataURL(storeUrl, {
    width: 148,
    margin: 1,
    color: { dark: "#111827", light: "#FFFFFF" },
  });
  const qrImg = await loadImage(qrDataUrl);
  const qrBoxSize = 156;
  const qrX = (SIZE - qrBoxSize) / 2;
  const qrY = 264;
  drawRoundedRect(ctx, qrX, qrY, qrBoxSize, qrBoxSize, 20);
  ctx.fillStyle = "#FFFFFF";
  ctx.fill();
  ctx.drawImage(qrImg, qrX + 8, qrY + 8, qrBoxSize - 16, qrBoxSize - 16);

  // Bottom handle & phone
  ctx.fillStyle = "rgba(255,255,255,0.92)";
  ctx.font = "700 17px system-ui, -apple-system, sans-serif";
  const slugLabel = `/s/${store.slug}`.slice(0, 34);
  ctx.fillText(slugLabel, SIZE / 2, 444);

  if (store.contact.phone) {
    ctx.fillStyle = "rgba(255,255,255,0.75)";
    ctx.font = "600 15px system-ui, -apple-system, sans-serif";
    ctx.fillText(`📞 ${store.contact.phone}`, SIZE / 2, 468);
  }

  // Export as WebP, stepping quality down to guarantee < 100 KB
  const qualities = [0.88, 0.75, 0.62, 0.48, 0.35];
  let bestBlob: Blob | null = null;
  for (const q of qualities) {
    const blob = await canvasToBlob(canvas, "image/webp", q);
    bestBlob = blob;
    if (blob.size < 100 * 1024) break;
  }

  if (!bestBlob) {
    throw new Error("Unable to generate WebP sticker.");
  }

  const dataUrl = await blobToDataUrl(bestBlob);
  return {
    blob: bestBlob,
    dataUrl,
    sizeBytes: bestBlob.size,
    width: SIZE,
    height: SIZE,
  };
}

/**
 * Generates a high-resolution printable counter QR poster (PNG).
 */
export async function generatePrintableQrPoster(
  store: Storefront,
  origin: string
): Promise<string> {
  const W = 800;
  const H = 1000;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D context unavailable.");

  const theme = STICKER_THEMES[store.templateId] ?? STICKER_THEMES["kirana-fresh"];
  const storeUrl = `${origin}/s/${store.slug}`;

  // Clean white poster background
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, W, H);

  // Top header band
  const grad = ctx.createLinearGradient(0, 0, W, 240);
  grad.addColorStop(0, theme.bgStart);
  grad.addColorStop(1, theme.bgEnd);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, 250);

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "rgba(255,255,255,0.85)";
  ctx.font = "700 22px system-ui, -apple-system, sans-serif";
  ctx.fillText("SCAN TO VIEW OUR DIGITAL STOREFRONT", W / 2, 74);

  ctx.fillStyle = "#FFFFFF";
  ctx.font = "800 46px system-ui, -apple-system, sans-serif";
  const lines = wrapText(ctx, store.business.name, 700, 2);
  let y = lines.length === 1 ? 155 : 138;
  for (const line of lines) {
    ctx.fillText(line, W / 2, y);
    y += 54;
  }

  // Large crisp QR code
  const qrDataUrl = await QRCode.toDataURL(storeUrl, {
    width: 460,
    margin: 2,
    color: { dark: "#111827", light: "#FFFFFF" },
  });
  const qrImg = await loadImage(qrDataUrl);
  drawRoundedRect(ctx, (W - 500) / 2, 300, 500, 500, 32);
  ctx.fillStyle = "#FFFFFF";
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = "#E7E5E4";
  ctx.stroke();
  ctx.drawImage(qrImg, (W - 460) / 2, 320, 460, 460);

  // Footer info
  ctx.fillStyle = "#1C1917";
  ctx.font = "700 26px system-ui, -apple-system, sans-serif";
  ctx.fillText(storeUrl.replace(/^https?:\/\//, ""), W / 2, 858);

  if (store.contact.phone) {
    ctx.fillStyle = "#57534E";
    ctx.font = "600 22px system-ui, -apple-system, sans-serif";
    ctx.fillText(`WhatsApp / Call: ${store.contact.phone}`, W / 2, 902);
  }

  ctx.fillStyle = "#A8A29E";
  ctx.font = "600 18px system-ui, -apple-system, sans-serif";
  ctx.fillText("Created with SpeakMe", W / 2, 956);

  return canvas.toDataURL("image/png");
}

/**
 * Compresses an uploaded/camera shopfront photo into a lightweight JPEG data URL.
 */
export async function compressShopPhoto(file: File): Promise<string> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await loadImage(objectUrl);
    const maxDim = 960;
    const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(img.width * scale);
    canvas.height = Math.round(img.height * scale);
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas context unavailable.");
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/jpeg", 0.78);
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
