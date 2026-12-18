"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type Enquiry = {
  id: number;
  name: string;
  phone: string;
  email: string;
  message: string;
  status: "NEW" | "CONTACTED";
  createdAt: string;
  contactedAt: string | null;
  property: { title: string; slug: string };
};

type Filter = "" | "NEW" | "CONTACTED";

export function EnquiryTable() {
  const router = useRouter();
  const [filter, setFilter] = useState<Filter>("");
  const [items, setItems] = useState<Enquiry[] | null>(null);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState<number | null>(null);

  const load = useCallback(async () => {
    const res = await fetch(`/api/admin/enquiries${filter ? `?status=${filter}` : ""}`);
    if (res.status === 401) return router.replace("/admin/login");
    if (!res.ok) return setError("Could not load enquiries");
    setItems((await res.json()).items);
  }, [filter, router]);

  useEffect(() => {
    load();
  }, [load]);

  async function markContacted(id: number) {
    setBusyId(id);
    const res = await fetch(`/api/admin/enquiries/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "CONTACTED" }),
    });
    setBusyId(null);
    if (!res.ok) return setError("Could not update the enquiry");
    await load();
  }

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.replace("/admin/login");
  }

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2 text-sm">
          {(["", "NEW", "CONTACTED"] as Filter[]).map((f) => (
            <button
              key={f || "all"}
              onClick={() => setFilter(f)}
              className={`rounded-full border px-3 py-1 ${filter === f ? "bg-emerald-700 text-white" : "bg-white"}`}
            >
              {f === "" ? "All" : f === "NEW" ? "New" : "Contacted"}
            </button>
          ))}
        </div>
        <button onClick={logout} className="text-sm text-gray-600 underline">
          Log out
        </button>
      </div>

      {error && <p className="mb-3 rounded-md bg-red-50 p-3 text-red-700">{error}</p>}
      {!items && <p className="text-gray-500">Loading…</p>}
      {items?.length === 0 && <p className="rounded-md bg-white p-6 text-center text-gray-600">No enquiries yet.</p>}

      {/* Cards on phones, a table from md up */}
      <ul className="space-y-3 md:hidden">
        {items?.map((e) => (
          <li key={e.id} className="rounded-lg border bg-white p-4 text-sm">
            <div className="flex justify-between gap-2">
              <span className="font-semibold">{e.name}</span>
              <StatusBadge status={e.status} />
            </div>
            <p className="text-gray-600">{e.property.title}</p>
            <p>
              {e.phone} · {e.email}
            </p>
            <p className="mt-1 text-gray-700">{e.message}</p>
            <p className="mt-1 text-xs text-gray-500">{new Date(e.createdAt).toLocaleString("en-IN")}</p>
            <ContactButton enquiry={e} busy={busyId === e.id} onClick={() => markContacted(e.id)} />
          </li>
        ))}
      </ul>

      {items && items.length > 0 && (
        <div className="hidden overflow-x-auto rounded-lg border bg-white md:block">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-100 text-xs uppercase text-gray-600">
              <tr>
                <th className="p-3">Received</th>
                <th className="p-3">Property</th>
                <th className="p-3">Contact</th>
                <th className="p-3">Message</th>
                <th className="p-3">Status</th>
                <th className="p-3" />
              </tr>
            </thead>
            <tbody>
              {items.map((e) => (
                <tr key={e.id} className="border-t align-top">
                  <td className="p-3 whitespace-nowrap text-gray-600">{new Date(e.createdAt).toLocaleString("en-IN")}</td>
                  <td className="p-3">
                    <a href={`/properties/${e.property.slug}`} className="text-emerald-700 hover:underline">
                      {e.property.title}
                    </a>
                  </td>
                  <td className="p-3">
                    <div className="font-semibold">{e.name}</div>
                    <div>{e.phone}</div>
                    <div className="text-gray-600">{e.email}</div>
                  </td>
                  <td className="max-w-xs p-3 text-gray-700">{e.message}</td>
                  <td className="p-3">
                    <StatusBadge status={e.status} />
                  </td>
                  <td className="p-3">
                    <ContactButton enquiry={e} busy={busyId === e.id} onClick={() => markContacted(e.id)} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

function StatusBadge({ status }: { status: Enquiry["status"] }) {
  const isNew = status === "NEW";
  return (
    <span className={`rounded-full px-2 py-0.5 text-xs ${isNew ? "bg-blue-100 text-blue-800" : "bg-gray-200 text-gray-700"}`}>
      {isNew ? "New" : "Contacted"}
    </span>
  );
}

function ContactButton({ enquiry, busy, onClick }: { enquiry: Enquiry; busy: boolean; onClick: () => void }) {
  if (enquiry.status === "CONTACTED") {
    return <span className="mt-2 block text-xs text-gray-500">Done</span>;
  }
  return (
    <button
      onClick={onClick}
      disabled={busy}
      className="mt-2 whitespace-nowrap rounded-md bg-emerald-700 px-3 py-1 text-xs font-semibold text-white disabled:opacity-60"
    >
      {busy ? "Saving…" : "Mark contacted"}
    </button>
  );
}
