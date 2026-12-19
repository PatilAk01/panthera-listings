"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Icon } from "./Icon";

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
  const [search, setSearch] = useState("");
  const [items, setItems] = useState<Enquiry[] | null>(null);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState<number | null>(null);

  // Load every enquiry once and filter in the browser, so the counts stay right.
  const load = useCallback(async () => {
    const res = await fetch("/api/admin/enquiries");
    if (res.status === 401) return router.replace("/admin/login");
    if (!res.ok) return setError("Could not load enquiries");
    setItems((await res.json()).items);
  }, [router]);

  useEffect(() => {
    load();
  }, [load]);

  const counts = useMemo(() => {
    const all = items ?? [];
    return { "": all.length, NEW: all.filter((e) => e.status === "NEW").length, CONTACTED: all.filter((e) => e.status === "CONTACTED").length };
  }, [items]);

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (items ?? []).filter(
      (e) => (!filter || e.status === filter) && (!q || [e.name, e.phone, e.email, e.property.title].some((v) => v.toLowerCase().includes(q))),
    );
  }, [items, filter, search]);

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

  const stats: { key: Filter; label: string; tone: string }[] = [
    { key: "", label: "All enquiries", tone: "text-slate-900" },
    { key: "NEW", label: "New", tone: "text-indigo-600" },
    { key: "CONTACTED", label: "Contacted", tone: "text-emerald-600" },
  ];

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Enquiries</h1>
          <p className="text-sm text-slate-500">Call or email the buyer, then mark the enquiry as contacted.</p>
        </div>
        <button onClick={logout} className="flex items-center gap-1.5 rounded-full border bg-white px-3 py-1.5 text-sm text-slate-600 hover:text-slate-900">
          <Icon name="logout" /> Log out
        </button>
      </div>

      {/* The stat cards double as the status filter */}
      <div className="mb-5 grid grid-cols-3 gap-3">
        {stats.map((s) => (
          <button
            key={s.key || "all"}
            onClick={() => setFilter(s.key)}
            aria-pressed={filter === s.key}
            className={`rounded-2xl border bg-white p-3 text-left shadow-sm transition sm:p-4 ${filter === s.key ? "border-indigo-500 ring-2 ring-indigo-100" : "hover:border-indigo-300"}`}
          >
            <p className="text-xs text-slate-500 sm:text-sm">{s.label}</p>
            <p className={`text-2xl font-bold ${s.tone}`}>{items ? counts[s.key] : "–"}</p>
          </button>
        ))}
      </div>

      <label className="relative mb-4 block">
        <span className="sr-only">Search enquiries</span>
        <Icon name="search" className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name, phone, email or property"
          className="w-full rounded-xl border bg-white py-2.5 pr-3 pl-9 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 focus:outline-none"
        />
      </label>

      {error && <p className="mb-3 rounded-xl bg-red-50 p-3 text-red-700">{error}</p>}
      {!items && <div className="h-40 animate-pulse rounded-2xl bg-slate-200/70" />}
      {items && visible.length === 0 && (
        <div className="rounded-2xl border border-dashed bg-white p-10 text-center text-slate-500">
          <Icon name="inbox" className="mx-auto h-8 w-8 text-slate-400" />
          <p className="mt-2">{items.length === 0 ? "No enquiries yet." : "No enquiries match."}</p>
        </div>
      )}

      {/* Cards on phones, a table from md up */}
      <ul className="space-y-3 md:hidden">
        {visible.map((e) => (
          <li key={e.id} className="animate-rise rounded-2xl border bg-white p-4 text-sm shadow-sm">
            <div className="flex justify-between gap-2">
              <span className="font-semibold">{e.name}</span>
              <StatusBadge status={e.status} />
            </div>
            <a href={`/properties/${e.property.slug}`} className="text-indigo-600">
              {e.property.title}
            </a>
            <p className="mt-2 text-slate-700">{e.message}</p>
            <ContactLinks enquiry={e} />
            <div className="mt-3 flex items-center justify-between">
              <span className="text-xs text-slate-500">{timeAgo(e.createdAt)}</span>
              <ContactButton enquiry={e} busy={busyId === e.id} onClick={() => markContacted(e.id)} />
            </div>
          </li>
        ))}
      </ul>

      {visible.length > 0 && (
        <div className="hidden overflow-x-auto rounded-2xl border bg-white shadow-sm md:block">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs text-slate-500 uppercase">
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
              {visible.map((e) => (
                <tr key={e.id} className="border-t align-top transition hover:bg-indigo-50/40">
                  <td className="p-3 whitespace-nowrap text-slate-600" title={new Date(e.createdAt).toLocaleString("en-IN")}>
                    {timeAgo(e.createdAt)}
                  </td>
                  <td className="p-3">
                    <a href={`/properties/${e.property.slug}`} className="font-medium text-indigo-600 hover:underline">
                      {e.property.title}
                    </a>
                  </td>
                  <td className="p-3">
                    <div className="font-semibold">{e.name}</div>
                    <ContactLinks enquiry={e} />
                  </td>
                  <td className="max-w-xs p-3 text-slate-700">{e.message}</td>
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

function timeAgo(iso: string): string {
  const mins = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours} h ago`;
  const days = Math.round(hours / 24);
  if (days < 7) return `${days} d ago`;
  return new Date(iso).toLocaleDateString("en-IN");
}

function ContactLinks({ enquiry: e }: { enquiry: Enquiry }) {
  return (
    <div className="mt-1 flex flex-col gap-0.5 text-slate-600">
      <a href={`tel:${e.phone}`} className="flex items-center gap-1.5 hover:text-indigo-600">
        <Icon name="phone" className="h-3.5 w-3.5" /> {e.phone}
      </a>
      <a href={`mailto:${e.email}`} className="flex items-center gap-1.5 break-all hover:text-indigo-600">
        <Icon name="mail" className="h-3.5 w-3.5 shrink-0" /> {e.email}
      </a>
    </div>
  );
}

function StatusBadge({ status }: { status: Enquiry["status"] }) {
  const isNew = status === "NEW";
  return (
    <span className={`h-fit rounded-full px-2.5 py-0.5 text-xs font-semibold ${isNew ? "bg-indigo-100 text-indigo-700" : "bg-emerald-100 text-emerald-700"}`}>
      {isNew ? "New" : "Contacted"}
    </span>
  );
}

function ContactButton({ enquiry, busy, onClick }: { enquiry: Enquiry; busy: boolean; onClick: () => void }) {
  if (enquiry.status === "CONTACTED") {
    return (
      <span className="flex items-center gap-1 text-xs text-emerald-600">
        <Icon name="check" className="h-3.5 w-3.5" /> Done
      </span>
    );
  }
  return (
    <button
      onClick={onClick}
      disabled={busy}
      className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold whitespace-nowrap text-white transition hover:bg-indigo-700 disabled:opacity-60"
    >
      {busy ? "Saving…" : "Mark contacted"}
    </button>
  );
}
