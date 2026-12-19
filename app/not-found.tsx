import Link from "next/link";
import { Icon } from "@/components/Icon";

export default function NotFound() {
  return (
    <main className="mx-auto max-w-md px-4 py-16 text-center">
      <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-indigo-100 text-indigo-600">
        <Icon name="search" className="h-7 w-7" />
      </span>
      <h1 className="mt-4 text-2xl font-bold">Page not found</h1>
      <p className="mt-1 text-slate-500">This home may have been removed, or the link is wrong.</p>
      <Link href="/" className="mt-6 inline-block rounded-full bg-indigo-600 px-5 py-2 font-semibold text-white hover:bg-indigo-700">
        Back to listings
      </Link>
    </main>
  );
}
