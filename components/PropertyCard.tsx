import Link from "next/link";
import { formatPrice, statusLabel } from "@/lib/format";
import { cityGradient } from "@/lib/theme";
import type { PropertyDTO } from "@/lib/types";
import { Icon } from "./Icon";

export function PropertyCard({ property: p, index = 0 }: { property: PropertyDTO; index?: number }) {
  const ready = p.status === "READY";
  return (
    <Link
      href={`/properties/${p.slug}`}
      style={{ animationDelay: `${Math.min(index, 8) * 40}ms` }}
      className="group animate-rise flex flex-col overflow-hidden rounded-2xl border bg-white shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-xl hover:shadow-indigo-900/10 focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:outline-none"
    >
      <div className={`relative h-24 sm:h-32 bg-gradient-to-br ${cityGradient(p.city)}`}>
        <Icon name="home" className="absolute right-4 bottom-3 h-16 w-16 text-white/25 transition group-hover:scale-110" />
        <span className="absolute top-3 left-3 rounded-full bg-white/90 px-2.5 py-1 text-xs font-semibold text-slate-800">{p.city}</span>
        <span
          className={`absolute top-3 right-3 rounded-full px-2.5 py-1 text-xs font-semibold ${ready ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"}`}
        >
          {statusLabel(p.status)}
        </span>
      </div>
      <div className="flex flex-1 flex-col p-4">
        <h2 className="font-semibold text-slate-900 group-hover:text-indigo-700">{p.title}</h2>
        <p className="mt-1 flex items-center gap-1 text-sm text-slate-500">
          <Icon name="pin" className="h-3.5 w-3.5" />
          {p.locality}, {p.city}
        </p>
        <div className="mt-3 flex gap-4 text-sm text-slate-600">
          <span className="flex items-center gap-1">
            <Icon name="bed" className="h-4 w-4 text-indigo-500" /> {p.bhk} BHK
          </span>
          <span className="flex items-center gap-1">
            <Icon name="area" className="h-4 w-4 text-indigo-500" /> {p.areaSqft.toLocaleString("en-IN")} sq ft
          </span>
        </div>
        <div className="mt-auto flex items-end justify-between pt-4">
          <p className="text-xl font-bold text-slate-900">{formatPrice(p.price)}</p>
          <span className="text-sm font-medium text-indigo-600 opacity-80 transition group-hover:translate-x-0.5 group-hover:opacity-100">View →</span>
        </div>
      </div>
    </Link>
  );
}
