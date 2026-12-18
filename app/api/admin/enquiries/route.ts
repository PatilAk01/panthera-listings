import { NextRequest, NextResponse } from "next/server";
import { listEnquiries } from "@/lib/enquiries";
import { enquiryStatusQuerySchema } from "@/lib/validation";

// GET /api/admin/enquiries?status=NEW|CONTACTED   (admin only, see middleware.ts)
export async function GET(req: NextRequest) {
  const status = req.nextUrl.searchParams.get("status") || undefined;
  const parsed = enquiryStatusQuerySchema.safeParse(status);
  if (!parsed.success) {
    return NextResponse.json({ error: "status must be NEW or CONTACTED" }, { status: 400 });
  }
  return NextResponse.json({ items: await listEnquiries(parsed.data) });
}
