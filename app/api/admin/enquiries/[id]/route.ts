import { NextResponse } from "next/server";
import { markContacted } from "@/lib/enquiries";
import { enquiryUpdateSchema, fieldErrors } from "@/lib/validation";

// PATCH /api/admin/enquiries/:id  { status: "CONTACTED" }   (admin only)
export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ error: "Invalid enquiry id" }, { status: 400 });
  }

  const parsed = enquiryUpdateSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) {
    return NextResponse.json({ errors: fieldErrors(parsed.error) }, { status: 400 });
  }

  const enquiry = await markContacted(id);
  if (!enquiry) {
    return NextResponse.json({ error: "Enquiry not found" }, { status: 404 });
  }
  return NextResponse.json(enquiry);
}
