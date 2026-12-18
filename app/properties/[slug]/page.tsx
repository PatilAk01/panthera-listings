import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EmiCalculator } from "@/components/EmiCalculator";
import { EnquiryForm } from "@/components/EnquiryForm";
import { findPropertyBySlug } from "@/lib/properties";
import { formatPrice, statusLabel } from "@/lib/format";

type Props = { params: Promise<{ slug: string }> };

// SEO: a unique title, description and social preview for each property.
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = await findPropertyBySlug(slug);
  if (!p) return { title: "Property not found" };

  const title = `${p.title}, ${p.bhk} BHK in ${p.locality}, ${p.city}`;
  const description = `${p.bhk} BHK, ${p.areaSqft} sq ft in ${p.locality}, ${p.city} for ${formatPrice(p.price)}. ${statusLabel(p.status)}. Enquire now.`;
  return {
    title,
    description,
    alternates: { canonical: `/properties/${p.slug}` },
    openGraph: { title, description, type: "website", url: `/properties/${p.slug}` },
    twitter: { card: "summary", title, description },
  };
}

// Server-rendered so the full listing (and later the SEO tags) is in the HTML.
export default async function PropertyPage({ params }: Props) {
  const { slug } = await params;
  const p = await findPropertyBySlug(slug);
  if (!p) notFound();

  const facts = [
    ["Price", formatPrice(p.price)],
    ["Configuration", `${p.bhk} BHK`],
    ["Area", `${p.areaSqft.toLocaleString("en-IN")} sq ft`],
    ["Price per sq ft", `₹${Math.round(p.price / p.areaSqft).toLocaleString("en-IN")}`],
    ["Status", statusLabel(p.status)],
    ["Location", `${p.locality}, ${p.city}`],
  ];

  return (
    <main className="mx-auto max-w-5xl p-4">
      <Link href="/" className="text-sm text-emerald-700 hover:underline">
        ← Back to listings
      </Link>
      <h1 className="mt-2 text-2xl font-bold">{p.title}</h1>
      <p className="text-gray-600">
        {p.locality}, {p.city}
      </p>

      <div className="mt-6 grid gap-6 md:grid-cols-[1fr_360px]">
        <section className="space-y-6">
          <dl className="grid grid-cols-2 gap-3 rounded-lg border bg-white p-4 sm:grid-cols-3">
            {facts.map(([label, value]) => (
              <div key={label}>
                <dt className="text-xs text-gray-500">{label}</dt>
                <dd className="font-semibold">{value}</dd>
              </div>
            ))}
          </dl>
          <p className="rounded-lg border bg-white p-4 text-gray-700">{p.description}</p>
          <EmiCalculator price={p.price} />
        </section>
        <aside className="space-y-6">
          <EnquiryForm propertyId={p.id} />
        </aside>
      </div>
    </main>
  );
}
