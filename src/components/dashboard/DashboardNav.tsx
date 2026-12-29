"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { withParams } from "@/lib/range";

const pages = [
  { label: "Overview", href: "/dashboard" },
  { label: "Levels", href: "/dashboard/levels" },
  { label: "Sessions", href: "/dashboard/sessions" },
  { label: "Players", href: "/dashboard/players" },
  { label: "Events", href: "/dashboard/events" },
  { label: "Setup", href: "/dashboard/setup" },
];

export function DashboardNav() {
  const pathname = usePathname();
  const range = useSearchParams().get("range") ?? undefined;

  return (
    <nav aria-label="Dashboard" className="-mx-5 flex overflow-x-auto px-5 [scrollbar-width:none] sm:mx-0 sm:px-0">
      {pages.map((page) => {
        const active = page.href === "/dashboard" ? pathname === page.href : pathname.startsWith(page.href);
        return (
          <Link
            key={page.href}
            href={withParams(page.href, { range })}
            aria-current={active ? "page" : undefined}
            className={`flex h-11 shrink-0 items-center border-b-4 px-2 text-sm font-semibold -outline-offset-2 transition-colors first:-ml-2 sm:px-3.5 sm:text-[15px] sm:first:-ml-3.5 ${
              active ? "border-lime text-white" : "border-transparent text-map-soft hover:text-white"
            }`}
          >
            {page.label}
          </Link>
        );
      })}
    </nav>
  );
}
