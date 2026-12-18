"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { PropertyCard } from "./PropertyCard";
import type { PropertyDTO } from "@/lib/types";

// Fetches listings from the REST API whenever the URL filters change.
export function Listings() {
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

  if (error) return <p className="rounded-md bg-red-50 p-3 text-red-700">{error}</p>;
  if (!items) return <p className="text-gray-500">Loading listings…</p>;
  if (items.length === 0) {
    return <p className="rounded-md bg-white p-6 text-center text-gray-600">No homes match these filters.</p>;
  }

  return (
    <>
      <p className="mb-3 text-sm text-gray-600">{items.length} homes found</p>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((p) => (
          <PropertyCard key={p.id} property={p} />
        ))}
      </div>
    </>
  );
}
