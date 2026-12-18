import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

// Base for absolute URLs in meta tags (canonical, Open Graph).
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "Panthera Listings", template: "%s | Panthera Listings" },
  description: "Browse flats and homes for sale, filter by city, BHK and budget, and send an enquiry.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-gray-50 text-gray-900 antialiased">
        <header className="border-b bg-white">
          <nav className="mx-auto flex max-w-5xl items-center justify-between p-4">
            <Link href="/" className="text-lg font-bold text-emerald-700">
              Panthera Listings
            </Link>
            <Link href="/admin" className="text-sm text-gray-600 hover:text-gray-900">
              Admin
            </Link>
          </nav>
        </header>
        {children}
      </body>
    </html>
  );
}
