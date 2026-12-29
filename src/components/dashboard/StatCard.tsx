import type { LucideIcon } from "lucide-react";

type StatCardProps = {
  label: string;
  value: number | string;
  detail: string;
  icon: LucideIcon;
  accent: "green" | "lime" | "blue" | "amber";
};

const accents = {
  green: "text-[#356f43]",
  lime: "text-[#71851a]",
  blue: "text-[#425f98]",
  amber: "text-[#a64832]",
};

export function StatCard({ label, value, detail, icon: Icon, accent }: StatCardProps) {
  return (
    <article className="relative min-w-0 px-4 py-4 first:pl-0 last:pr-0 sm:px-6 sm:py-5">
      <div className="flex items-center gap-2"><span className={`inline-flex size-5 items-center justify-center ${accents[accent]}`}><Icon className="size-4" strokeWidth={2.2} /></span><p className="font-mono text-[10px] font-bold uppercase tracking-[0.13em] text-[#62675d]">{label}</p></div>
      <p className="mt-3 font-serif text-[38px] leading-none tracking-[-0.06em] text-[#1a211e] sm:text-[46px]">{value}</p>
      <p className="mt-2 font-mono text-[9px] uppercase tracking-[0.05em] text-[#909184]">{detail}</p>
    </article>
  );
}
