// 8500000 -> "₹85 L", 11200000 -> "₹1.12 Cr" (Indian lakh/crore units)
export function formatPrice(rupees: number): string {
  if (rupees >= 1_00_00_000) return `₹${trim(rupees / 1_00_00_000)} Cr`;
  if (rupees >= 1_00_000) return `₹${trim(rupees / 1_00_000)} L`;
  return formatRupees(rupees);
}

// 52345.6 -> "₹52,346" with Indian digit grouping
export function formatRupees(rupees: number): string {
  return `₹${Math.round(rupees).toLocaleString("en-IN")}`;
}

export function statusLabel(status: "READY" | "UNDER_CONSTRUCTION"): string {
  return status === "READY" ? "Ready to move" : "Under construction";
}

function trim(n: number): string {
  return Number(n.toFixed(2)).toString();
}
