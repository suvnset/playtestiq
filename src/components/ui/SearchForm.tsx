import { Search } from "lucide-react";
import { field } from "@/components/ui/styles";

// A plain GET form, so searches work without JavaScript and can be shared as links.
export function SearchForm({ action, label, name = "q", defaultValue, hidden, children }: {
  action: string;
  label: string;
  name?: string;
  defaultValue?: string;
  hidden?: Record<string, string | undefined>;
  children?: React.ReactNode;
}) {
  return (
    <form action={action} className="flex flex-wrap gap-2">
      {Object.entries(hidden ?? {}).map(([key, value]) => value && <input key={key} type="hidden" name={key} value={value} />)}
      {children}
      <input key={defaultValue} type="search" name={name} defaultValue={defaultValue} aria-label={label} placeholder={label} className={`${field} w-56 max-w-full flex-1 sm:flex-none`} />
      <button className="inline-flex h-10 items-center gap-2 bg-ink px-4 text-sm font-semibold text-white transition-colors hover:bg-soft">
        <Search className="size-4" /> Search
      </button>
    </form>
  );
}
