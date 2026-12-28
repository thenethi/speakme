import { NextResponse } from "next/server";
import { getStoreBySlug, updateStoreBySlug } from "@/lib/db";
import type { Storefront } from "@/types/storefront";

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const store = getStoreBySlug(slug);
  if (!store) {
    return NextResponse.json({ error: "Storefront not found." }, { status: 404 });
  }
  return NextResponse.json({ store });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const patch = (await request.json()) as Partial<
      Omit<Storefront, "id" | "slug" | "createdAt">
    >;

    const updated = updateStoreBySlug(slug, patch);
    if (!updated) {
      return NextResponse.json(
        { error: "Storefront not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({ store: updated });
  } catch {
    return NextResponse.json(
      { error: "Invalid update payload." },
      { status: 400 }
    );
  }
}
