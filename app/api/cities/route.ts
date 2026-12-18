import { NextResponse } from "next/server";
import { listCities } from "@/lib/properties";

// GET /api/cities -> ["Bengaluru", "Hyderabad", ...] for the city filter
export async function GET() {
  return NextResponse.json(await listCities());
}
