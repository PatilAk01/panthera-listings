import type { Metadata } from "next";
import { SiteHeader } from "@/components/SiteHeader";
import "./globals.css";

// Base for absolute URLs in meta tags (canonical, Open Graph).
// Netlify sets URL; Vercel sets VERCEL_PROJECT_PRODUCTION_URL.
const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  process.env.URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "Panthera Listings", template: "%s | Panthera Listings" },
  description: "Browse flats and homes for sale, filter by city, BHK and budget, and send an enquiry.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col bg-slate-50 text-slate-900 antialiased">
        <SiteHeader />
        <div className="flex-1">{children}</div>
        <footer className="border-t bg-white py-6 text-center text-xs text-slate-500">
          Panthera Listings · All listings and enquiries are sample data
        </footer>
      </body>
    </html>
  );
}
