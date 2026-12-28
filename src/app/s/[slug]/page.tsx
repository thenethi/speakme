import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { getStoreBySlug } from "@/lib/db";
import { StorefrontRenderer } from "@/components/templates/StorefrontRenderer";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  await connection();
  const { slug } = await params;
  const store = getStoreBySlug(slug);

  if (!store) {
    return {
      title: "Storefront Not Found | SpeakMe",
    };
  }

  return {
    title: `${store.business.name} | ${store.business.category} | SpeakMe`,
    description:
      store.seo.metaDescription ||
      store.business.tagline ||
      `Visit ${store.business.name} online.`,
    keywords: store.seo.keywords,
  };
}

async function StorefrontContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  await connection();
  const { slug } = await params;
  const store = getStoreBySlug(slug);

  if (!store) {
    notFound();
  }

  return <StorefrontRenderer store={store} />;
}

export default function PublicStorefrontPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-stone-50 text-sm text-stone-500">
          Loading storefront...
        </div>
      }
    >
      <StorefrontContent params={params} />
    </Suspense>
  );
}
