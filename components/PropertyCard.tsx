import Link from "next/link";
import { formatPrice, statusLabel } from "@/lib/format";
import type { PropertyDTO } from "@/lib/types";

export function PropertyCard({ property: p }: { property: PropertyDTO }) {
  const ready = p.status === "READY";
  return (
    <Link
      href={`/properties/${p.slug}`}
      className="block rounded-lg border bg-white p-4 shadow-sm transition hover:shadow-md"
    >
      <div className="flex items-start justify-between gap-2">
        <h2 className="font-semibold">{p.title}</h2>
        <span
          className={`shrink-0 rounded-full px-2 py-0.5 text-xs ${
            ready ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"
          }`}
        >
          {statusLabel(p.status)}
        </span>
      </div>
      <p className="mt-1 text-sm text-gray-600">
        {p.locality}, {p.city}
      </p>
      <p className="mt-3 text-xl font-bold text-emerald-700">{formatPrice(p.price)}</p>
      <p className="text-sm text-gray-600">
        {p.bhk} BHK · {p.areaSqft.toLocaleString("en-IN")} sq ft
      </p>
    </Link>
  );
}
