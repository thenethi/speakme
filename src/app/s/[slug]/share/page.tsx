import { Suspense } from "react";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { getStoreBySlug } from "@/lib/db";
import { ShareKitClient } from "@/components/ShareKitClient";

async function ShareKitLoader({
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

  return <ShareKitClient store={store} />;
}

export default function ShareKitPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-stone-50 text-sm text-stone-500">
          Preparing your WhatsApp Sticker &amp; QR Share Kit...
        </div>
      }
    >
      <ShareKitLoader params={params} />
    </Suspense>
  );
}
