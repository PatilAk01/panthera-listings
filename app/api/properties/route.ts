import { NextRequest, NextResponse } from "next/server";
import { findProperties } from "@/lib/properties";
import { fieldErrors, listingQuerySchema } from "@/lib/validation";

// GET /api/properties?city=Pune&bhk=2&minPrice=0&maxPrice=9000000&sort=price_asc
export async function GET(req: NextRequest) {
  const params = Object.fromEntries(req.nextUrl.searchParams);
  const parsed = listingQuerySchema.safeParse(params);
  if (!parsed.success) {
    return NextResponse.json({ errors: fieldErrors(parsed.error) }, { status: 400 });
  }
  const items = await findProperties(parsed.data);
  return NextResponse.json({ items });
}
