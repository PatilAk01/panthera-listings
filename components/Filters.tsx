"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

const BUDGETS = [
  { label: "₹25 L", value: 2_500_000 },
  { label: "₹50 L", value: 5_000_000 },
  { label: "₹1 Cr", value: 10_000_000 },
  { label: "₹2 Cr", value: 20_000_000 },
  { label: "₹5 Cr", value: 50_000_000 },
];

// Filter state lives in the URL (?city=Pune&bhk=2...), so results are
// shareable and the back button works.
export function Filters() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [cities, setCities] = useState<string[]>([]);

  useEffect(() => {
    fetch("/api/cities")
      .then((res) => res.json())
      .then(setCities)
      .catch(() => setCities([]));
  }, []);

  function update(key: string, value: string) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    router.replace(`${pathname}?${next}`, { scroll: false });
  }

  const selectClass = "w-full rounded-md border bg-white p-2 text-sm";

  return (
    <div className="mb-6 grid grid-cols-2 gap-3 rounded-lg border bg-white p-4 sm:grid-cols-5">
      <label className="text-xs text-gray-600">
        City
        <select className={selectClass} value={params.get("city") ?? ""} onChange={(e) => update("city", e.target.value)}>
          <option value="">All cities</option>
          {cities.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </label>
      <label className="text-xs text-gray-600">
        BHK
        <select className={selectClass} value={params.get("bhk") ?? ""} onChange={(e) => update("bhk", e.target.value)}>
          <option value="">Any</option>
          {[1, 2, 3, 4, 5].map((n) => (
            <option key={n} value={n}>
              {n} BHK
            </option>
          ))}
        </select>
      </label>
      <label className="text-xs text-gray-600">
        Min price
        <select className={selectClass} value={params.get("minPrice") ?? ""} onChange={(e) => update("minPrice", e.target.value)}>
          <option value="">No min</option>
          {BUDGETS.map((b) => (
            <option key={b.value} value={b.value}>
              {b.label}
            </option>
          ))}
        </select>
      </label>
      <label className="text-xs text-gray-600">
        Max price
        <select className={selectClass} value={params.get("maxPrice") ?? ""} onChange={(e) => update("maxPrice", e.target.value)}>
          <option value="">No max</option>
          {BUDGETS.map((b) => (
            <option key={b.value} value={b.value}>
              {b.label}
            </option>
          ))}
        </select>
      </label>
      <label className="col-span-2 text-xs text-gray-600 sm:col-span-1">
        Sort
        <select className={selectClass} value={params.get("sort") ?? ""} onChange={(e) => update("sort", e.target.value)}>
          <option value="">Newest</option>
          <option value="price_asc">Price: low to high</option>
          <option value="price_desc">Price: high to low</option>
        </select>
      </label>
    </div>
  );
}
