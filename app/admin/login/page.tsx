"use client";

import { useState } from "react";
import { Icon } from "@/components/Icon";

export default function LoginPage() {
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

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
      // Full page load so the new cookie is sent and no cached redirect is reused.
      window.location.assign("/admin");
      return;
    }
    const data = await res.json().catch(() => ({}));
    setError(data.error ?? Object.values(data.errors ?? {})[0] ?? "Login failed");
  }

  const inputClass = "mt-1 w-full rounded-lg border px-3 py-2 font-normal focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 focus:outline-none";

  return (
    <main className="mx-auto max-w-sm px-4 py-12">
      <form onSubmit={onSubmit} className="animate-rise space-y-4 rounded-2xl border bg-white p-6 shadow-lg shadow-indigo-900/5">
        <div className="text-center">
          <span className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-indigo-600 text-white">
            <Icon name="inbox" className="h-6 w-6" />
          </span>
          <h1 className="mt-3 text-xl font-bold">Admin login</h1>
          <p className="text-sm text-slate-500">Sign in to see and manage enquiries.</p>
        </div>
        <label className="block text-sm font-medium text-slate-700">
          Username
          <input name="username" required autoComplete="username" className={inputClass} />
        </label>
        <label className="block text-sm font-medium text-slate-700">
          Password
          <span className="relative block">
            <input name="password" type={showPassword ? "text" : "password"} required autoComplete="current-password" className={`${inputClass} pr-10`} />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute top-1/2 right-2 mt-0.5 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700"
            >
              <Icon name={showPassword ? "eyeOff" : "eye"} />
            </button>
          </span>
        </label>
        {error && <p className="rounded-lg bg-red-50 p-2 text-sm text-red-700">{error}</p>}
        <button
          disabled={loading}
          className="w-full rounded-lg bg-indigo-600 p-2.5 font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:opacity-60"
        >
          {loading ? "Signing in…" : "Sign in"}
        </button>
      </form>
    </main>
  );
}
