import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { EventVolumeChart } from "@/components/dashboard/EventVolumeChart";
import { LevelTable } from "@/components/dashboard/LevelTable";
import { NoProject } from "@/components/dashboard/NoProject";
import { SessionTable } from "@/components/dashboard/SessionTable";
import { HotspotMap } from "@/components/maps/HotspotMap";
import { EmptyState } from "@/components/ui/EmptyState";
import { PageHeader } from "@/components/ui/PageHeader";
import { primaryButton, textLink } from "@/components/ui/styles";
import {
  findCluster,
  findWall,
  getEventCounts,
  getLevelMap,
  getLevelStats,
  getSessions,
  getSummary,
  getVolume,
  PLAYER_DIED,
} from "@/lib/analytics";
import { formatDuration, formatEventName, formatLevel, formatNumber, plural } from "@/lib/format";
import { getCurrentProject } from "@/lib/projects";
import { parseRange, withParams, type SearchParams } from "@/lib/range";

export default async function OverviewPage({ searchParams }: { searchParams: SearchParams }) {
  const project = await getCurrentProject();
  if (!project) return <NoProject />;

  const range = parseRange((await searchParams).range);
  const [summary, levels, counts, volume, sessions] = await Promise.all([
    getSummary(project.id, range),
    getLevelStats(project.id, range),
    getEventCounts(project.id, range),
    getVolume(project.id, range),
    getSessions(project.id, range, { take: 6 }),
  ]);
  const { current, previous } = summary;

  if (current.events === 0) {
    return (
      <>
        <PageHeader title={project.name}>Nothing was recorded {range.phrase}.</PageHeader>
        <div className="mt-8">
          <EmptyState title="Waiting for the first run" href="/dashboard/setup" action="Open setup">
            Send an event from your game and this page fills in. If you have older data, choose a longer time range.
          </EmptyState>
        </div>
      </>
    );
  }

  const wall = findWall(levels);
  const map = wall && (await getLevelMap(project.id, wall.level, range));
  const cluster = map && findCluster(map, PLAYER_DIED);
  const stuck = wall ? wall.reached - wall.cleared : 0;

  const totals = [
    { label: "Players", value: formatNumber(current.players), now: current.players, before: previous?.players },
    { label: "Sessions", value: formatNumber(current.sessions), now: current.sessions, before: previous?.sessions },
    { label: "Events", value: formatNumber(current.events), now: current.events, before: previous?.events },
    {
      label: "Median session",
      value: current.medianSession === null ? "No data" : formatDuration(current.medianSession),
      now: current.medianSession ?? 0,
      before: previous?.medianSession ?? undefined,
    },
  ];
  const mostCommon = counts[0]?.count ?? 1;

  return (
    <>
      {wall ? (
        <>
          <PageHeader title={`${formatLevel(wall.level)} is stopping ${stuck} of ${wall.reached} players`} />
          <section aria-label="Where players are stuck" className="mt-6 grid items-center gap-x-10 gap-y-6 lg:grid-cols-[minmax(0,1.9fr)_minmax(0,1fr)]">
            {map && (
              <div className="tile-corners">
                <HotspotMap data={map} label={`Map of ${formatLevel(wall.level)}. Deaths are highlighted over the route players took.`} />
              </div>
            )}
            <div>
              <p className="text-lg leading-relaxed">
                They reached it{range.hours !== null && ` ${range.phrase}`} and have not cleared it yet.{" "}
                {cluster && (
                  <>
                    <strong>
                      {cluster.count} of its {plural(cluster.total, "death")}
                    </strong>{" "}
                    happened around x {cluster.x}, y {cluster.y}.
                  </>
                )}
              </p>
              <Link href={withParams("/dashboard/levels", { level: wall.level, range: range.value })} className={`mt-5 ${primaryButton}`}>
                Open the {formatLevel(wall.level)} map <ArrowRight className="size-4" />
              </Link>
              {map && (
                <p className="mt-6 flex flex-wrap gap-x-5 gap-y-1 text-sm text-soft">
                  <span className="flex items-center gap-2"><span className="size-3 bg-[#4b6054]" />Players passed here</span>
                  <span className="flex items-center gap-2"><span className="size-3 bg-coral" />Players died here</span>
                </p>
              )}
            </div>
          </section>
        </>
      ) : (
        <PageHeader title={project.name}>
          {levels.length > 0
            ? `No level is holding players back ${range.phrase}, or too few players have reached one to tell.`
            : "Add a level property to your events and this page will show where players get stuck."}
        </PageHeader>
      )}

      <dl className="mt-10 grid grid-cols-2 gap-y-6 border-y border-ink py-5 lg:grid-cols-4">
        {totals.map((total) => {
          const change = total.before ? Math.round(((total.now - total.before) / total.before) * 100) : null;
          return (
            <div key={total.label} className="border-line pr-4 even:border-l even:pl-5 lg:not-first:border-l lg:not-first:pl-5">
              <dt className="text-sm font-semibold text-soft">{total.label}</dt>
              <dd className="mt-1 text-[32px] leading-tight font-bold tracking-tight">{total.value}</dd>
              {previous && (
                <dd className="text-sm text-soft">
                  {change === null ? "No earlier period" : change === 0 ? "Same as before" : `${change > 0 ? "Up" : "Down"} ${Math.abs(change)}% on the ${range.label} before`}
                </dd>
              )}
            </div>
          );
        })}
      </dl>

      {levels.length > 0 && (
        <section className="mt-12">
          <h2 className="mb-4 text-xl font-bold">How far players get</h2>
          <LevelTable levels={levels} range={range.value} />
        </section>
      )}

      <div className="mt-12 grid gap-x-12 gap-y-12 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <section className="min-w-0">
          <h2 className="mb-4 text-xl font-bold">Events per {volume.unit}</h2>
          <EventVolumeChart data={volume.points} unit={volume.unit} />
        </section>
        <section className="min-w-0">
          <h2 className="mb-4 text-xl font-bold">Most common events</h2>
          <ul>
            {counts.slice(0, 7).map((item) => (
              <li key={item.eventName}>
                <Link href={withParams("/dashboard/events", { event: item.eventName, range: range.value })} className="group block py-1.5">
                  <span className="flex justify-between gap-3 text-[15px]">
                    <span className="truncate group-hover:underline">{formatEventName(item.eventName)}</span>
                    <span className="font-semibold tabular-nums">{formatNumber(item.count)}</span>
                  </span>
                  <span className={`mt-1 block h-1.5 ${item.eventName === PLAYER_DIED ? "bg-rust" : "bg-stone"}`} style={{ width: `${(item.count / mostCommon) * 100}%` }} />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {sessions.rows.length > 0 && (
        <section className="mt-12">
          <div className="mb-4 flex items-baseline justify-between gap-4">
            <h2 className="text-xl font-bold">Latest sessions</h2>
            <Link href={withParams("/dashboard/sessions", { range: range.value })} className={`text-sm ${textLink}`}>
              See all {formatNumber(sessions.total)}
            </Link>
          </div>
          <SessionTable sessions={sessions.rows} range={range.value} />
        </section>
      )}
    </>
  );
}
