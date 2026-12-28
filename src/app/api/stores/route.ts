import { NextResponse } from "next/server";
import { createStoreWithUniqueSlug, listStores } from "@/lib/db";
import type { CreateStorefrontInput, TemplateId } from "@/types/storefront";

const VALID_TEMPLATES: TemplateId[] = [
  "kirana-fresh",
  "salon-luxe",
  "food-warm",
  "service-pro",
];

export async function GET() {
  try {
    const stores = listStores(50);
    return NextResponse.json({ stores });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to load stores.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Partial<CreateStorefrontInput>;

    if (!body.business?.name?.trim()) {
      return NextResponse.json(
        { error: "Business name is required to publish." },
        { status: 400 }
      );
    }

    const templateId: TemplateId = VALID_TEMPLATES.includes(
      body.templateId as TemplateId
    )
      ? (body.templateId as TemplateId)
      : "kirana-fresh";

    const input: CreateStorefrontInput = {
      slug: body.slug?.trim() || undefined,
      templateId,
      language: body.language || "en-IN",
      business: {
        name: body.business.name.trim(),
        category: body.business.category?.trim() || "Local Business",
        tagline:
          body.business.tagline?.trim() ||
          `Welcome to ${body.business.name.trim()}`,
        ownerName: body.business.ownerName?.trim() || undefined,
      },
      location: {
        formattedAddress: body.location?.formattedAddress?.trim() || "",
        lat: Number(body.location?.lat) || 0,
        lng: Number(body.location?.lng) || 0,
        landmark: body.location?.landmark?.trim() || undefined,
        googleMapsUrl: body.location?.googleMapsUrl?.trim() || "",
        serviceRadiusKm: Number(body.location?.serviceRadiusKm) || 3,
      },
      services: Array.isArray(body.services) ? body.services : [],
      contact: {
        phone: body.contact?.phone?.trim() || "",
        whatsappNumber:
          body.contact?.whatsappNumber?.trim() ||
          body.contact?.phone?.trim() ||
          "",
        upiId: body.contact?.upiId?.trim() || undefined,
      },
      operations: {
        openingHours: body.operations?.openingHours?.trim() || "",
        weeklyOff: body.operations?.weeklyOff?.trim() || undefined,
        homeDelivery: Boolean(body.operations?.homeDelivery),
        acceptsUPI: body.operations?.acceptsUPI ?? true,
        acceptsCash: body.operations?.acceptsCash ?? true,
      },
      media: {
        shopPhotoUrl: body.media?.shopPhotoUrl,
        qrCodeDataUrl: body.media?.qrCodeDataUrl,
        whatsappStickerDataUrl: body.media?.whatsappStickerDataUrl,
      },
      seo: {
        metaDescription:
          body.seo?.metaDescription?.trim() ||
          `${body.business.name.trim()} | ${
            body.business.category?.trim() || "Local Storefront"
          }`,
        keywords: Array.isArray(body.seo?.keywords) ? body.seo.keywords : [],
      },
    };

    const store = createStoreWithUniqueSlug(input);
    return NextResponse.json({ store }, { status: 201 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to publish storefront.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
