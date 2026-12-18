import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto max-w-5xl p-4 text-center">
      <h1 className="mt-10 text-2xl font-bold">Page not found</h1>
      <Link href="/" className="mt-4 inline-block text-emerald-700 hover:underline">
        Back to listings
      </Link>
    </main>
  );
}
