import Link from "next/link";
import { SampleRuns } from "@/components/maps/SampleRuns";
import { Logo } from "@/components/ui/Logo";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative flex flex-1 flex-col overflow-hidden bg-map">
      <header className="on-dark text-white">
        <div className="mx-auto flex h-16 max-w-[1280px] items-center px-5 sm:px-8">
          <Link href="/" aria-label="PlaytestIQ home">
            <Logo onDark />
          </Link>
        </div>
      </header>
      <main className="relative z-10 mx-auto w-full max-w-[1280px] px-5 pt-6 sm:px-8 sm:pt-12 lg:pb-24">
        <div className="tile-corners max-w-[440px] bg-ground px-6 py-8 sm:px-9 sm:py-10">{children}</div>
      </main>
      <div aria-hidden="true" className="mt-auto lg:absolute lg:inset-x-0 lg:bottom-0">
        <SampleRuns />
      </div>
    </div>
  );
}
