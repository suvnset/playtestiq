import { Suspense } from "react";
import { RangePicker } from "@/components/ui/RangePicker";

export function PageHeader({ title, children, range = true }: { title: string; children?: React.ReactNode; range?: boolean }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
      <div className="min-w-0">
        <h1 className="display text-[28px] sm:text-[34px]">{title}</h1>
        {children && <p className="mt-2 max-w-[64ch] text-pretty text-soft">{children}</p>}
      </div>
      {range && (
        <Suspense>
          <RangePicker />
        </Suspense>
      )}
    </div>
  );
}
