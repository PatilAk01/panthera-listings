// A colour per city for the card covers, since listings have no photos.
const CITY_GRADIENTS: Record<string, string> = {
  Pune: "from-indigo-500 to-violet-500",
  Mumbai: "from-sky-500 to-cyan-400",
  Bengaluru: "from-emerald-500 to-teal-400",
  Hyderabad: "from-amber-400 to-rose-500",
};

export function cityGradient(city: string): string {
  return CITY_GRADIENTS[city] ?? "from-slate-500 to-slate-400";
}
