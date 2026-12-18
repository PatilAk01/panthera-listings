import { NextResponse } from "next/server";
import { findPropertyBySlug } from "@/lib/properties";

// GET /api/properties/:slug
export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const property = await findPropertyBySlug(slug);
  if (!property) {
    return NextResponse.json({ error: "Property not found" }, { status: 404 });
  }
  return NextResponse.json(property);
}
