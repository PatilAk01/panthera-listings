import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EmiCalculator } from "@/components/EmiCalculator";
import { EnquiryForm } from "@/components/EnquiryForm";
import { findPropertyBySlug } from "@/lib/properties";
import { Icon, type IconName } from "@/components/Icon";
import { formatPrice, statusLabel } from "@/lib/format";
import { cityGradient } from "@/lib/theme";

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

  const ready = p.status === "READY";
  const facts: [IconName, string, string][] = [
    ["bed", "Configuration", `${p.bhk} BHK`],
    ["area", "Area", `${p.areaSqft.toLocaleString("en-IN")} sq ft`],
    ["rupee", "Price per sq ft", `₹${Math.round(p.price / p.areaSqft).toLocaleString("en-IN")}`],
    ["clock", "Status", statusLabel(p.status)],
  ];

  return (
    <main>
      <section className={`bg-gradient-to-br ${cityGradient(p.city)} text-white`}>
        <div className="mx-auto max-w-6xl px-4 pt-6 pb-16">
          <Link href="/" className="inline-flex items-center gap-1 rounded-full bg-white/15 px-3 py-1 text-sm backdrop-blur hover:bg-white/25">
            <Icon name="arrowLeft" className="h-4 w-4" /> All homes
          </Link>
          <div className="mt-5 flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${ready ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"}`}>
                {statusLabel(p.status)}
              </span>
              <h1 className="mt-3 text-3xl font-bold tracking-tight">{p.title}</h1>
              <p className="mt-1 flex items-center gap-1 text-white/90">
                <Icon name="pin" /> {p.locality}, {p.city}
              </p>
            </div>
            <p className="text-3xl font-bold">{formatPrice(p.price)}</p>
          </div>
        </div>
      </section>

      <div className="mx-auto -mt-8 grid max-w-6xl gap-6 px-4 pb-12 md:grid-cols-[1fr_360px]">
        <section className="space-y-6">
          <dl className="animate-rise grid grid-cols-2 gap-3 sm:grid-cols-4">
            {facts.map(([icon, label, value]) => (
              <div key={label} className="rounded-2xl border bg-white p-4 shadow-sm">
                <Icon name={icon} className="h-5 w-5 text-indigo-600" />
                <dt className="mt-2 text-xs text-slate-500">{label}</dt>
                <dd className="font-semibold">{value}</dd>
              </div>
            ))}
          </dl>
          <div className="rounded-2xl border bg-white p-5 shadow-sm">
            <h2 className="text-lg font-semibold">About this home</h2>
            <p className="mt-2 leading-relaxed text-slate-700">{p.description}</p>
          </div>
          <EmiCalculator price={p.price} />
        </section>
        <aside>
          <div className="md:sticky md:top-20">
            <EnquiryForm propertyId={p.id} />
          </div>
        </aside>
      </div>
    </main>
  );
}
