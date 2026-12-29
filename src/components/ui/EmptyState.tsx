import Link from "next/link";
import { textLink } from "@/components/ui/styles";

export function EmptyState({ title, children, href, action }: { title: string; children: React.ReactNode; href?: string; action?: string }) {
  return (
    <div className="border border-dashed border-stone px-6 py-14 text-center">
      <h2 className="text-lg font-bold">{title}</h2>
      <p className="mx-auto mt-1.5 max-w-[52ch] text-soft">{children}</p>
      {href && action && (
        <Link href={href} className={`mt-4 inline-block ${textLink}`}>
          {action}
        </Link>
      )}
    </div>
  );
}
