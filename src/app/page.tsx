import Link from "next/link";
import {
  Activity,
  ArrowRight,
  BarChart3,
  Database,
  Gauge,
  KeyRound,
  Send,
} from "lucide-react";

// small status cards shown beside the main headline
const snapshot = [
  { label: "Seed script", value: "200", detail: "Sample events per run" },
  { label: "API route", value: "/api/events", detail: "Validated JSON intake" },
  { label: "Dashboard", value: "Live", detail: "Postgres-backed metrics" },
];

// steps shown in the event pipeline section
const eventFlow = [
  {
    icon: KeyRound,
    title: "Project key",
    text: "Use the seeded demo_api_key while local development is running.",
  },
  {
    icon: Send,
    title: "Event intake",
    text: "Post gameplay events with player, session, name, properties, and time.",
  },
  {
    icon: BarChart3,
    title: "Analytics view",
    text: "Open the dashboard to review totals, player counts, sessions, and event volume.",
  },
];

// example request body shown in the api panel
const samplePayload = `{
  "apiKey": "demo_api_key",
  "playerId": "player_42",
  "sessionId": "session_42",
  "eventName": "level_completed",
  "properties": {
    "level": 3,
    "durationSeconds": 128,
    "deaths": 2
  }
}`;

export default function Home() {
  return (
    <main className="min-h-screen bg-[#f7f8f5] text-[#151713]">
      {/* top navigation for the app */}
      <header className="border-b border-[#dfe4d6] bg-white">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-4">
          <div className="flex items-center gap-3">
            <span className="flex size-9 items-center justify-center rounded-lg bg-[#163832] text-white">
              <Activity className="size-5" aria-hidden="true" />
            </span>
            <span className="text-lg font-semibold">PlaytestIQ</span>
          </div>
          <Link
            href="/dashboard"
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#163832] px-4 text-sm font-semibold text-white transition hover:bg-[#24564d]"
          >
            <Gauge className="size-4" aria-hidden="true" />
            Dashboard
          </Link>
        </div>
      </header>

      {/* main intro area for the product */}
      <section className="border-b border-[#dfe4d6] bg-white">
        <div className="mx-auto grid w-full max-w-6xl gap-10 px-5 py-12 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.14em] text-[#6e793e]">
              Indie playtest analytics
            </p>
            <h1 className="mt-4 max-w-3xl text-5xl font-semibold leading-[1.05] text-[#151713] md:text-6xl">
              Understand where players thrive, stall, and quit.
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-8 text-[#555f52]">
              A lightweight event pipeline for recording gameplay signals and
              turning them into a focused dashboard.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/dashboard"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-[#163832] px-5 font-semibold text-white transition hover:bg-[#24564d]"
              >
                <BarChart3 className="size-5" aria-hidden="true" />
                Open Dashboard
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
              <a
                href="#api"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-lg border border-[#b9c2aa] px-5 font-semibold text-[#25332d] transition hover:bg-[#eef2e8]"
              >
                <Database className="size-5" aria-hidden="true" />
                Event API
              </a>
            </div>
          </div>

          {/* quick project status cards */}
          <div className="grid gap-3">
            {snapshot.map((item) => (
              <div
                key={item.label}
                className="rounded-lg border border-[#dfe4d6] bg-[#fbfcf8] p-5"
              >
                <p className="text-sm font-medium text-[#66705f]">
                  {item.label}
                </p>
                <p className="mt-2 text-3xl font-semibold text-[#151713]">
                  {item.value}
                </p>
                <p className="mt-1 text-sm text-[#66705f]">{item.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* event flow and api example section */}
      <section className="mx-auto grid w-full max-w-6xl gap-8 px-5 py-12 lg:grid-cols-[0.85fr_1.15fr]">
        <div>
          <h2 className="text-2xl font-semibold">Event Pipeline</h2>
          <div className="mt-6 grid gap-3">
            {eventFlow.map((item) => {
              // store the icon component in a capitalized variable so jsx can render it
              const Icon = item.icon;

              return (
                <div
                  key={item.title}
                  className="rounded-lg border border-[#dfe4d6] bg-white p-5"
                >
                  <div className="flex items-start gap-4">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-[#edf3dc] text-[#5d6f1b]">
                      <Icon className="size-5" aria-hidden="true" />
                    </span>
                    <div>
                      <h3 className="font-semibold text-[#151713]">
                        {item.title}
                      </h3>
                      <p className="mt-1 text-sm leading-6 text-[#66705f]">
                        {item.text}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* example payload developers can copy into a request */}
        <div id="api" className="rounded-lg bg-[#141612] p-5 text-[#eef2e8]">
          <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-4">
            <div>
              <p className="text-sm text-[#aeb9a9]">POST</p>
              <h2 className="mt-1 text-xl font-semibold">/api/events</h2>
            </div>
            <span className="rounded-lg bg-[#d6ee7c] px-3 py-1 text-sm font-semibold text-[#18240c]">
              JSON
            </span>
          </div>
          <pre className="mt-5 overflow-x-auto rounded-lg bg-black/35 p-4 text-sm leading-6 text-[#f8faf4]">
            <code>{samplePayload}</code>
          </pre>
        </div>
      </section>
    </main>
  );
}
