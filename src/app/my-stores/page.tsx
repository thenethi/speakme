import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { listStores } from "@/lib/db";
import { MyStoresClient } from "@/components/MyStoresClient";

async function StoresListLoader() {
  await connection();
  const stores = listStores(50);
  return <MyStoresClient initialStores={stores} />;
}

export default function MyStoresPage() {
  return (
    <div className="min-h-screen bg-white text-black">
      <header className="sticky top-0 z-30 border-b border-gray-200 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-sm font-extrabold text-white"
            >
              S
            </Link>
            <div>
              <h1 className="text-base font-extrabold text-black leading-none">
                My Shops
              </h1>
              <p className="text-[11px] text-gray-500 mt-0.5">
                Search, switch designs, copy links, or download stickers.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/"
              className="hidden sm:inline-flex rounded-full border border-gray-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-gray-800 hover:border-blue-600 hover:text-blue-600 transition-colors"
            >
              Home
            </Link>
            <Link
              href="/create"
              className="shimmer-btn rounded-full bg-blue-600 px-4 py-1.5 text-xs font-bold text-white hover:bg-blue-700 transition-colors"
            >
              + New Shop
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <Suspense
          fallback={
            <div className="py-12 text-center text-sm text-gray-500">
              Loading your shops...
            </div>
          }
        >
          <StoresListLoader />
        </Suspense>
      </main>
    </div>
  );
}
