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

// Used by the enquiry form (instant feedback) AND by POST /api/enquiries
// (the real check, because the browser can be bypassed).
export const enquirySchema = z.object({
  propertyId: z.coerce.number({ error: "Missing property" }).int().positive("Missing property"),
  name: z.string({ error: "Please enter your name" }).trim().min(2, "Please enter your name").max(80, "Name is too long"),
  phone: z
    .string({ error: "Enter a 10-digit Indian mobile number" })
    .trim()
    .transform((v) => v.replace(/[\s-]/g, ""))
    .pipe(z.string().regex(/^(\+91)?[6-9]\d{9}$/, "Enter a 10-digit Indian mobile number")),
  email: z.string({ error: "Enter a valid email address" }).trim().toLowerCase().max(120, "Email is too long").pipe(z.email("Enter a valid email address")),
  message: z
    .string({ error: "Please write a short message" })
    .trim()
    .min(10, "Message should be at least 10 characters")
    .max(1000, "Message should be under 1000 characters"),
});

export type EnquiryInput = z.infer<typeof enquirySchema>;

export const loginSchema = z.object({
  username: z.string({ error: "Enter your username" }).trim().min(1, "Enter your username").max(50),
  password: z.string({ error: "Enter your password" }).min(1, "Enter your password").max(200),
});

export const enquiryStatusQuerySchema = z.enum(["NEW", "CONTACTED"]).optional();

// The only change the admin can make today. Kept as an object so more
// fields (notes, assignee) can be added later without breaking the API.
export const enquiryUpdateSchema = z.object({
  status: z.literal("CONTACTED", { error: 'status must be "CONTACTED"' }),
});

// Turns a ZodError into { field: "first message" } for the client.
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}
