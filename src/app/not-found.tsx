import Link from "next/link";
import { primaryButton } from "@/components/ui/styles";

export default function NotFound() {
  return (
    <main className="mx-auto w-full max-w-[1280px] flex-1 px-5 py-24 sm:px-8">
      <h1 className="display text-[36px] sm:text-[52px]">This room is not on the map</h1>
      <p className="mt-4 max-w-[52ch] text-lg text-soft">
        The page may have moved, or the session may belong to a different project, another account, or an earlier seed.
      </p>
      <Link href="/dashboard" className={`mt-7 ${primaryButton}`}>
        Go to the dashboard
      </Link>
    </main>
  );
}
