"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "./Icon";

export function SiteHeader() {
  const pathname = usePathname();
  const onAdmin = pathname.startsWith("/admin");
  const linkClass = (active: boolean) =>
    `rounded-full px-3 py-1.5 text-sm font-medium transition ${active ? "bg-indigo-600 text-white" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"}`;

  return (
    <header className="sticky top-0 z-20 border-b bg-white/80 backdrop-blur">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link href="/" className="flex items-center gap-2 font-bold text-slate-900">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-indigo-600 text-white">
            <Icon name="home" />
          </span>
          Panthera<span className="-ml-1.5 text-indigo-600">Listings</span>
        </Link>
        <div className="flex items-center gap-1">
          <Link href="/" className={linkClass(!onAdmin)}>
            Homes
          </Link>
          <Link href="/admin" className={linkClass(onAdmin)}>
            Admin
          </Link>
        </div>
      </nav>
    </header>
  );
}
