"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Icon } from "./Icon";

const BUDGETS = [
  { label: "₹25 L", value: 2_500_000 },
  { label: "₹50 L", value: 5_000_000 },
  { label: "₹1 Cr", value: 10_000_000 },
  { label: "₹2 Cr", value: 20_000_000 },
  { label: "₹5 Cr", value: 50_000_000 },
];

const FILTER_KEYS = ["city", "bhk", "minPrice", "maxPrice", "sort"];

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

  const activeCount = FILTER_KEYS.filter((k) => params.get(k)).length;
  const city = params.get("city") ?? "";
  const bhk = params.get("bhk") ?? "";
  const selectClass = "mt-1 w-full rounded-lg border bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 focus:outline-none";

  return (
    <div className="animate-rise mb-8 space-y-4 rounded-2xl border bg-white p-4 shadow-lg shadow-indigo-900/5 sm:p-5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 font-semibold">
          <Icon name="sliders" className="h-4 w-4 text-indigo-600" />
          Filters
          {activeCount > 0 && <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-xs text-indigo-700">{activeCount} on</span>}
        </h2>
        {activeCount > 0 && (
          <button onClick={() => router.replace(pathname, { scroll: false })} className="flex items-center gap-1 text-sm text-slate-500 hover:text-slate-900">
            <Icon name="x" className="h-3.5 w-3.5" /> Clear all
          </button>
        )}
      </div>

      <div>
        <p className="mb-2 text-xs font-medium text-slate-500">City</p>
        <div className="flex flex-wrap gap-2">
          <Chip active={!city} onClick={() => update("city", "")}>
            All cities
          </Chip>
          {cities.map((c) => (
            <Chip key={c} active={city === c} onClick={() => update("city", city === c ? "" : c)}>
              {c}
            </Chip>
          ))}
        </div>
      </div>

      <div>
        <p className="mb-2 text-xs font-medium text-slate-500">BHK</p>
        <div className="inline-flex rounded-full border bg-slate-50 p-1">
          {["", "1", "2", "3", "4", "5"].map((n) => (
            <button
              key={n || "any"}
              onClick={() => update("bhk", n)}
              aria-pressed={bhk === n}
              className={`rounded-full px-3 py-1 text-sm transition ${bhk === n ? "bg-white font-semibold text-indigo-700 shadow" : "text-slate-600 hover:text-slate-900"}`}
            >
              {n || "Any"}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <label className="text-xs font-medium text-slate-500">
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
        <label className="text-xs font-medium text-slate-500">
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
        <label className="col-span-2 text-xs font-medium text-slate-500 sm:col-span-1">
          Sort by
          <select className={selectClass} value={params.get("sort") ?? ""} onChange={(e) => update("sort", e.target.value)}>
            <option value="">Newest first</option>
            <option value="price_asc">Price: low to high</option>
            <option value="price_desc">Price: high to low</option>
          </select>
        </label>
      </div>
    </div>
  );
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      aria-pressed={active}
      className={`rounded-full border px-3.5 py-1.5 text-sm transition ${
        active ? "border-indigo-600 bg-indigo-600 text-white shadow-sm" : "bg-white text-slate-700 hover:border-indigo-300 hover:text-indigo-700"
      }`}
    >
      {children}
    </button>
  );
}
