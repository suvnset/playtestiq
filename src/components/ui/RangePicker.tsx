"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { defaultRange, ranges } from "@/lib/range";

export function RangePicker() {
  const pathname = usePathname();
  const params = useSearchParams();
  const current = ranges.find((range) => range.value === params.get("range")) ?? defaultRange;

  function hrefFor(value: string) {
    const next = new URLSearchParams(params);
    next.delete("page");
    if (value === defaultRange.value) next.delete("range");
    else next.set("range", value);
    const query = next.toString();
    return query ? `${pathname}?${query}` : pathname;
  }

  return (
    <nav aria-label="Time range" className="flex border border-stone bg-panel text-sm">
      {ranges.map((range) => (
        <Link
          key={range.value}
          href={hrefFor(range.value)}
          scroll={false}
          aria-current={range === current ? "true" : undefined}
          className={`flex h-10 items-center border-r border-stone px-3 font-semibold last:border-r-0 ${
            range === current ? "bg-ink text-white" : "text-soft transition-colors hover:bg-ground hover:text-ink"
          }`}
        >
          {range.label}
        </Link>
      ))}
    </nav>
  );
}
