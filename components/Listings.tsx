"use client";

import { useEffect, useState } from "react";
import { PropertyCard } from "./PropertyCard";
import type { PropertyDTO } from "@/lib/types";

// Fetches listings from the REST API in the browser.
export function Listings() {
  const [items, setItems] = useState<PropertyDTO[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/properties")
      .then((res) => (res.ok ? res.json() : Promise.reject(res)))
      .then((data) => setItems(data.items))
      .catch(() => setError("Could not load listings. Please try again."));
  }, []);

  if (error) return <p className="text-red-600">{error}</p>;
  if (!items) return <p className="text-gray-500">Loading listings…</p>;

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((p) => (
        <PropertyCard key={p.id} property={p} />
      ))}
    </div>
  );
}
