import { NextResponse } from "next/server";
import { isSlugAvailable, slugify, suggestUniqueSlug } from "@/lib/db";

interface CheckSlugBody {
  businessName?: string;
  area?: string;
  slug?: string;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as CheckSlugBody;
    const raw =
      body.slug?.trim() ||
      `${body.businessName?.trim() || ""} ${body.area?.trim() || ""}`.trim();

    if (!raw) {
      return NextResponse.json(
        { error: "Provide businessName or slug to check." },
        { status: 400 }
      );
    }

    const normalized = slugify(raw);
    const available = isSlugAvailable(normalized);
    const suggestedSlug = available ? normalized : suggestUniqueSlug(normalized);

    return NextResponse.json({
      slug: normalized,
      available,
      suggestedSlug,
    });
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 }
    );
  }
}
