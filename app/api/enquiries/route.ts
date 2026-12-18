import { NextResponse } from "next/server";
import { createEnquiry } from "@/lib/enquiries";
import { enquirySchema, fieldErrors } from "@/lib/validation";

// POST /api/enquiries  { propertyId, name, phone, email, message }
export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = enquirySchema.safeParse(body ?? {});
  if (!parsed.success) {
    return NextResponse.json({ errors: fieldErrors(parsed.error) }, { status: 400 });
  }

  const enquiry = await createEnquiry(parsed.data);
  if (!enquiry) {
    return NextResponse.json({ error: "Property not found" }, { status: 404 });
  }
  return NextResponse.json({ id: enquiry.id }, { status: 201 });
}
