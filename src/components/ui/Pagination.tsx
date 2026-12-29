import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { formatNumber } from "@/lib/format";

const step = "inline-flex h-10 items-center gap-1 border border-stone bg-panel px-3 text-sm font-semibold";

export function Pagination({ page, pageSize, total, hrefFor }: { page: number; pageSize: number; total: number; hrefFor: (page: number) => string }) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  if (total === 0) return null;

  return (
    <nav aria-label="Pages" className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm text-soft">
      <span>
        {formatNumber(Math.min((page - 1) * pageSize + 1, total))} to {formatNumber(Math.min(page * pageSize, total))} of {formatNumber(total)}
      </span>
      {pages > 1 && (
        <span className="flex gap-2">
          {page > 1 && (
            <Link href={hrefFor(page - 1)} className={`${step} text-ink hover:border-ink`}>
              <ChevronLeft className="size-4" /> Newer
            </Link>
          )}
          {page < pages && (
            <Link href={hrefFor(page + 1)} className={`${step} text-ink hover:border-ink`}>
              Older <ChevronRight className="size-4" />
            </Link>
          )}
        </span>
      )}
    </nav>
  );
}
