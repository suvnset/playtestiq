import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CodeTabs } from "@/components/CodeTabs";
import { SampleRuns } from "@/components/maps/SampleRuns";
import { SessionReplay } from "@/components/maps/SessionReplay";
import { Logo } from "@/components/ui/Logo";
import { primaryButton, textLink } from "@/components/ui/styles";
import { createSampleReplay } from "@/lib/sample-runs";
import { createSnippets } from "@/lib/snippets";

const answers = [
  {
    question: "Where do they quit?",
    text: "Every level shows how many players reached it, how many cleared it, and who is still stuck.",
  },
  {
    question: "What stopped them?",
    text: "Deaths, checkpoints, and pickups land on a map of the level, counted tile by tile.",
  },
  {
    question: "What did it look like?",
    text: "Open any session and scrub through it. The path redraws as the player walked it.",
  },
];

export default function Home() {
  return (
    <>
      <header className="on-dark bg-map text-white">
        <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-6 px-5 sm:px-8">
          <Logo onDark />
          <nav aria-label="Main" className="flex items-center gap-6 text-[15px] font-semibold">
            <a href="#replay" className="hidden text-map-soft transition-colors hover:text-white sm:inline">Replay</a>
            <a href="#api" className="hidden text-map-soft transition-colors hover:text-white sm:inline">Event API</a>
            <Link href="/dashboard" className="underline decoration-lime decoration-2 underline-offset-4 hover:text-lime">Dashboard</Link>
          </nav>
        </div>
      </header>

      <main className="flex-1">
        <section className="on-dark overflow-hidden bg-map text-white">
          <div className="mx-auto max-w-[1280px] px-5 pt-12 sm:px-8 sm:pt-16">
            <h1 className="display max-w-[17ch] text-[40px] sm:text-[60px] lg:text-[76px]">Find the jump everyone misses</h1>
            <div className="mt-6 flex flex-col gap-x-12 gap-y-6 md:flex-row md:items-end md:justify-between">
              <p className="max-w-[50ch] text-lg leading-relaxed text-map-soft">
                PlaytestIQ turns the events your game already knows about into maps of where players die, where they quit, and the runs that show why.
              </p>
              <Link href="/sign-up" className={`shrink-0 self-start focus-visible:outline-ink ${primaryButton}`}>
                Create an account <ArrowRight className="size-4" />
              </Link>
            </div>
          </div>
          <SampleRuns />
        </section>

        <section className="mx-auto grid max-w-[1280px] gap-x-12 gap-y-8 px-5 py-16 sm:px-8 sm:py-20 md:grid-cols-3">
          {answers.map((item) => (
            <div key={item.question}>
              <h2 className="text-[22px] font-bold tracking-tight">{item.question}</h2>
              <p className="mt-2 max-w-[42ch] leading-relaxed text-soft">{item.text}</p>
            </div>
          ))}
        </section>

        <section id="replay" className="mx-auto max-w-[1280px] scroll-mt-8 px-5 pb-20 sm:px-8">
          <h2 className="display text-[28px] sm:text-[38px]">Watch the run back</h2>
          <p className="mt-3 mb-7 max-w-[60ch] text-lg text-soft">
            This is the replay from the dashboard with a sample session loaded. Press play, or pick any moment from the list.
          </p>
          <SessionReplay events={createSampleReplay()} startAt={48} />
        </section>

        <section id="api" className="scroll-mt-8 bg-lime">
          <div className="mx-auto grid max-w-[1280px] gap-x-14 gap-y-8 px-5 py-16 sm:px-8 sm:py-20 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
            <div>
              <h2 className="display text-[28px] sm:text-[38px]">One request per moment</h2>
              <p className="mt-4 max-w-[46ch] text-lg leading-relaxed">
                Send a name, a player, and whatever context helps. Add a level and a position to put the moment on the map.
              </p>
              <Link href="/dashboard/setup" className={`mt-6 inline-block ${textLink} decoration-ink`}>
                Get a key for your game
              </Link>
            </div>
            <CodeTabs snippets={createSnippets("http://localhost:3000/api/events", "demo_api_key")} />
          </div>
        </section>
      </main>

      <footer className="on-dark bg-map text-white">
        <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-4 px-5 py-8 sm:px-8">
          <Logo onDark />
          <Link href="/dashboard" className="text-[15px] font-semibold text-map-soft hover:text-white">Open the dashboard</Link>
        </div>
      </footer>
    </>
  );
}
