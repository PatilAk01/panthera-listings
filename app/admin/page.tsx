import type { Metadata } from "next";
import { EnquiryTable } from "@/components/EnquiryTable";

export const metadata: Metadata = { title: "Enquiries", robots: { index: false } };

// Protected by middleware.ts: you only reach this page with a valid session.
export default function AdminPage() {
  return (
    <main className="mx-auto max-w-5xl p-4">
      <h1 className="mb-4 text-2xl font-bold">Enquiries</h1>
      <EnquiryTable />
    </main>
  );
}
