"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setLoading(true);
    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(Object.fromEntries(new FormData(e.currentTarget))),
    });
    setLoading(false);
    if (res.ok) {
      router.replace("/admin");
      router.refresh();
      return;
    }
    const data = await res.json().catch(() => ({}));
    setError(data.error ?? Object.values(data.errors ?? {})[0] ?? "Login failed");
  }

  return (
    <main className="mx-auto max-w-sm p-4">
      <form onSubmit={onSubmit} className="mt-10 space-y-3 rounded-lg border bg-white p-6">
        <h1 className="text-xl font-bold">Admin login</h1>
        <label className="block text-sm">
          Username
          <input name="username" required autoComplete="username" className="mt-1 w-full rounded-md border p-2" />
        </label>
        <label className="block text-sm">
          Password
          <input name="password" type="password" required autoComplete="current-password" className="mt-1 w-full rounded-md border p-2" />
        </label>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button
          disabled={loading}
          className="w-full rounded-md bg-emerald-700 p-2 font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
        >
          {loading ? "Signing in…" : "Sign in"}
        </button>
      </form>
    </main>
  );
}
