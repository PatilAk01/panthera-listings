import { Suspense } from "react";
import { Filters } from "@/components/Filters";
import { Listings } from "@/components/Listings";

export default function Home() {
  return (
    <main>
      <section className="bg-gradient-to-br from-indigo-700 via-indigo-600 to-violet-600 text-white">
        <div className="mx-auto max-w-6xl px-4 pt-10 pb-20 sm:pt-14">
          <p className="text-sm font-medium text-indigo-200">Pune · Mumbai · Bengaluru · Hyderabad</p>
          <h1 className="mt-2 max-w-2xl text-3xl font-bold tracking-tight sm:text-4xl">Find a home that fits your budget</h1>
          <p className="mt-3 max-w-xl text-indigo-100">Pick a city, BHK and price range. Open any home to see the details, check your EMI and send an enquiry.</p>
        </div>
      </section>
      <div className="mx-auto -mt-12 max-w-6xl px-4 pb-12">
        {/* useSearchParams needs a Suspense boundary in the App Router */}
        <Suspense fallback={<p className="text-slate-500">Loading…</p>}>
          <Filters />
          <Listings />
        </Suspense>
      </div>
    </main>
  );
}
