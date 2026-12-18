"use client";

import { useState } from "react";
import { enquirySchema, fieldErrors } from "@/lib/validation";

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
      <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-emerald-800">
        <p className="font-semibold">Thanks, your enquiry has been sent.</p>
        <p className="text-sm">Our team will call or email you soon.</p>
        <button className="mt-3 text-sm underline" onClick={() => setState("idle")}>
          Send another enquiry
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-3 rounded-lg border bg-white p-4">
      <h2 className="text-lg font-semibold">Enquire about this home</h2>
      <Field label="Name" name="name" error={errors.name} autoComplete="name" />
      <Field label="Phone" name="phone" type="tel" error={errors.phone} autoComplete="tel" placeholder="98765 43210" />
      <Field label="Email" name="email" type="email" error={errors.email} autoComplete="email" />
      <label className="block text-sm">
        Message
        <textarea
          name="message"
          rows={4}
          defaultValue="I am interested in this property. Please share more details."
          className={`mt-1 w-full rounded-md border p-2 ${errors.message ? "border-red-500" : ""}`}
        />
        {errors.message && <span className="text-xs text-red-600">{errors.message}</span>}
      </label>
      {serverError && <p className="text-sm text-red-600">{serverError}</p>}
      <button
        type="submit"
        disabled={state === "sending"}
        className="w-full rounded-md bg-emerald-700 p-2 font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
      >
        {state === "sending" ? "Sending…" : "Send enquiry"}
      </button>
    </form>
  );
}

function Field({ label, name, error, ...rest }: { label: string; name: string; error?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="block text-sm">
      {label}
      <input name={name} className={`mt-1 w-full rounded-md border p-2 ${error ? "border-red-500" : ""}`} {...rest} />
      {error && <span className="text-xs text-red-600">{error}</span>}
    </label>
  );
}
