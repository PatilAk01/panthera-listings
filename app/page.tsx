import { Suspense } from "react";
import { Filters } from "@/components/Filters";
import { Listings } from "@/components/Listings";

export default function Home() {
  return (
    <main className="mx-auto max-w-5xl p-4">
      <h1 className="mb-4 text-2xl font-bold">Homes for sale</h1>
      {/* useSearchParams needs a Suspense boundary in the App Router */}
      <Suspense fallback={<p className="text-gray-500">Loading…</p>}>
        <Filters />
        <Listings />
      </Suspense>
    </main>
  );
}
