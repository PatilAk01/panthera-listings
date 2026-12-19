"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { PropertyCard } from "./PropertyCard";
import { Icon } from "./Icon";
import type { PropertyDTO } from "@/lib/types";

// Fetches listings from the REST API whenever the URL filters change.
export function Listings() {
  const router = useRouter();
  const pathname = usePathname();
  const query = useSearchParams().toString();
  const [items, setItems] = useState<PropertyDTO[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    setItems(null);
    setError("");
    fetch(`/api/properties?${query}`)
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(Object.values(data.errors ?? {})[0] as string);
        setItems(data.items);
      })
      .catch((e: Error) => setError(e.message || "Could not load listings. Please try again."));
  }, [query]);

  if (error) return <p className="rounded-xl bg-red-50 p-4 text-red-700">{error}</p>;
  if (!items) {
    return (
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="h-72 animate-pulse rounded-2xl bg-slate-200/70" />
        ))}
      </div>
    );
  }
  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed bg-white p-10 text-center">
        <Icon name="search" className="mx-auto h-8 w-8 text-slate-400" />
        <p className="mt-3 font-semibold">No homes match these filters</p>
        <p className="text-sm text-slate-500">Try another city or a wider budget.</p>
        <button onClick={() => router.replace(pathname, { scroll: false })} className="mt-4 rounded-full bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700">
          Clear filters
        </button>
      </div>
    );
  }

  return (
    <>
      <p className="mb-4 text-sm text-slate-600">
        <span className="font-semibold text-slate-900">{items.length}</span> {items.length === 1 ? "home" : "homes"} found
      </p>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((p, i) => (
          <PropertyCard key={p.id} property={p} index={i} />
        ))}
      </div>
    </>
  );
}
