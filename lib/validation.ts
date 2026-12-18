import { z } from "zod";

// Query string for GET /api/properties. Every field is optional;
// empty strings from a blank <select> are treated as "not set".
const optionalInt = (min: number, max: number) =>
  z.preprocess(
    (v) => (v === "" || v === null ? undefined : v),
    z.coerce.number().int().min(min).max(max).optional(),
  );

export const listingQuerySchema = z
  .object({
    city: z.preprocess((v) => (v === "" || v === null ? undefined : v), z.string().max(60).optional()),
    bhk: optionalInt(1, 10),
    minPrice: optionalInt(0, 1_000_000_000),
    maxPrice: optionalInt(0, 1_000_000_000),
    sort: z.enum(["price_asc", "price_desc"]).optional(),
  })
  .refine((q) => q.minPrice === undefined || q.maxPrice === undefined || q.minPrice <= q.maxPrice, {
    message: "minPrice cannot be more than maxPrice",
    path: ["minPrice"],
  });

export type ListingQuery = z.infer<typeof listingQuerySchema>;

// Turns a ZodError into { field: "first message" } for the client.
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}
