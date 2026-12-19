"use client";

import { useState } from "react";
import { enquirySchema, fieldErrors } from "@/lib/validation";
import { Icon } from "./Icon";

type Errors = Record<string, string>;

export function EnquiryForm({ propertyId }: { propertyId: number }) {
  const [errors, setErrors] = useState<Errors>({});
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [serverError, setServerError] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setServerError("");
    const form = e.currentTarget;
    const values = { propertyId, ...Object.fromEntries(new FormData(form)) };

    // 1. Check in the browser first for instant feedback.
    const parsed = enquirySchema.safeParse(values);
    if (!parsed.success) {
      setErrors(fieldErrors(parsed.error));
      return;
    }
    setErrors({});
    setState("sending");

    // 2. The API validates again and saves.
    const res = await fetch("/api/enquiries", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(parsed.data),
    });
    if (res.status === 201) {
      form.reset();
      setState("sent");
      return;
    }
    const data = await res.json().catch(() => ({}));
    setErrors(data.errors ?? {});
    setServerError(data.error ?? (data.errors ? "" : "Something went wrong. Please try again."));
    setState("idle");
  }

  if (state === "sent") {
    return (
      <div className="animate-rise rounded-2xl border border-emerald-200 bg-white p-6 text-center shadow-sm">
        <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-emerald-100 text-emerald-700">
          <Icon name="check" className="h-6 w-6" />
        </span>
        <p className="mt-3 font-semibold">Thanks, your enquiry has been sent.</p>
        <p className="text-sm text-slate-500">Our team will call or email you soon.</p>
        <button className="mt-4 text-sm font-medium text-indigo-600 hover:underline" onClick={() => setState("idle")}>
          Send another enquiry
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-3 rounded-2xl border bg-white p-5 shadow-lg shadow-indigo-900/5">
      <div>
        <h2 className="text-lg font-semibold">Enquire about this home</h2>
        <p className="text-sm text-slate-500">Share your details and we will get back to you.</p>
      </div>
      <Field label="Name" name="name" error={errors.name} autoComplete="name" />
      <Field label="Phone" name="phone" type="tel" error={errors.phone} autoComplete="tel" placeholder="98765 43210" />
      <Field label="Email" name="email" type="email" error={errors.email} autoComplete="email" />
      <label className="block text-sm font-medium text-slate-700">
        Message
        <textarea
          name="message"
          rows={4}
          defaultValue="I am interested in this property. Please share more details."
          className={`${inputClass} ${errors.message ? "border-red-500" : ""}`}
        />
        {errors.message && <span className="text-xs text-red-600">{errors.message}</span>}
      </label>
      {serverError && <p className="text-sm text-red-600">{serverError}</p>}
      <button
        type="submit"
        disabled={state === "sending"}
        className="w-full rounded-lg bg-indigo-600 p-2.5 font-semibold text-white shadow-sm transition hover:bg-indigo-700 active:scale-[0.99] disabled:opacity-60"
      >
        {state === "sending" ? "Sending…" : "Send enquiry"}
      </button>
    </form>
  );
}

function Field({ label, name, error, ...rest }: { label: string; name: string; error?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="block text-sm font-medium text-slate-700">
      {label}
      <input name={name} className={`${inputClass} ${error ? "border-red-500" : ""}`} {...rest} />
      {error && <span className="text-xs text-red-600">{error}</span>}
    </label>
  );
}

const inputClass = "mt-1 w-full rounded-lg border px-3 py-2 font-normal text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 focus:outline-none";
