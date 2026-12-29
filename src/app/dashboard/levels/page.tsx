import type { Metadata } from "next";
import { LevelTable } from "@/components/dashboard/LevelTable";
import { NoProject } from "@/components/dashboard/NoProject";
import { LevelMap } from "@/components/maps/LevelMap";
import { EmptyState } from "@/components/ui/EmptyState";
import { PageHeader } from "@/components/ui/PageHeader";
import { findWall, getLevelMap, getLevelStats } from "@/lib/analytics";
import { formatLevel, plural } from "@/lib/format";
import { getCurrentProject } from "@/lib/projects";
import { firstParam, parseRange, type SearchParams } from "@/lib/range";

export const metadata: Metadata = { title: "Levels" };

export default async function LevelsPage({ searchParams }: { searchParams: SearchParams }) {
  const project = await getCurrentProject();
  if (!project) return <NoProject />;

  const params = await searchParams;
  const range = parseRange(params.range);
  const levels = await getLevelStats(project.id, range);

  if (levels.length === 0) {
    return (
      <>
        <PageHeader title="Levels" />
        <div className="mt-8">
          <EmptyState title={`No level data ${range.phrase}`} href="/dashboard/setup" action="See the event format">
            Levels appear here when events carry a level property. Add x and y to get the map as well.
          </EmptyState>
        </div>
      </>
    );
  }

  // open on the level that needs attention unless one was picked
  const requested = firstParam(params.level);
  const level = levels.find((item) => item.level === requested) ?? findWall(levels) ?? levels[0];
  const map = await getLevelMap(project.id, level.level, range);

  return (
    <>
      <PageHeader title={formatLevel(level.level)}>
        {plural(level.reached, "player")} reached it {range.phrase}. {level.cleared === level.reached ? "All of them" : level.cleared} cleared it, with {plural(level.deaths, "death")} along the way.
      </PageHeader>
      <div className="mt-7">
        {map ? (
          <LevelMap key={`${level.level}-${range.value}`} data={map} title={formatLevel(level.level)} />
        ) : (
          <EmptyState title="No positions for this level" href="/dashboard/setup" action="See the event format">
            Add numeric x and y properties to events from this level and they will be drawn here.
          </EmptyState>
        )}
      </div>
      <section className="mt-12">
        <h2 className="mb-4 text-xl font-bold">All levels</h2>
        <LevelTable levels={levels} range={range.value} selected={level.level} />
      </section>
    </>
  );
}
