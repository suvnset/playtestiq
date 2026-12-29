import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { SessionReplay, type ReplayEvent } from "@/components/maps/SessionReplay";
import { PageHeader } from "@/components/ui/PageHeader";
import { textLink } from "@/components/ui/styles";
import { PLAYER_DIED } from "@/lib/analytics";
import { formatDateTime, formatDuration, plural } from "@/lib/format";
import { getCurrentProject } from "@/lib/projects";
import { prisma } from "@/lib/prisma";
import { parseRange, withParams, type SearchParams } from "@/lib/range";

export const metadata: Metadata = { title: "Session replay" };

const EVENT_LIMIT = 2000;

export default async function SessionPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: SearchParams }) {
  const [{ id }, project, query] = await Promise.all([params, getCurrentProject(), searchParams]);
  if (!project) notFound();

  const session = await prisma.session.findFirst({
    where: { id, projectId: project.id },
    include: {
      player: { select: { externalPlayerId: true } },
      events: { orderBy: { timestamp: "asc" }, take: EVENT_LIMIT },
      _count: { select: { events: true } },
    },
  });
  if (!session || session.events.length === 0) notFound();

  const range = parseRange(query.range).value;
  const start = session.events[0].timestamp.getTime();
  const events: ReplayEvent[] = session.events.map((event) => {
    const properties = (event.properties ?? {}) as Record<string, unknown>;
    const { level, x, y } = properties;
    const placed = typeof x === "number" && typeof y === "number";
    return {
      id: event.id,
      name: event.eventName,
      at: (event.timestamp.getTime() - start) / 1000,
      level: typeof level === "number" || (typeof level === "string" && level) ? String(level) : null,
      x: placed ? x : null,
      y: placed ? y : null,
    };
  });
  const deaths = events.filter((event) => event.name === PLAYER_DIED).length;
  const player = session.player.externalPlayerId;

  return (
    <>
      <Link href={withParams("/dashboard/sessions", { range })} className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-soft hover:text-ink">
        <ArrowLeft className="size-4" /> Sessions
      </Link>
      <PageHeader title={session.externalSessionId} range={false}>
        <Link href={withParams("/dashboard/sessions", { q: player, range: "all" })} className={textLink}>
          {player}
        </Link>{" "}
        played for {formatDuration(events[events.length - 1].at)} on {formatDateTime(session.events[0].timestamp)} and died {plural(deaths, "time")}.
      </PageHeader>
      <div className="mt-7">
        <SessionReplay events={events} />
      </div>
      <p className="mt-3 text-sm text-soft">
        Straight lines join the positions your game sent. Send events more often for a closer path.
        {session._count.events > EVENT_LIMIT && ` Showing the first ${EVENT_LIMIT} events of ${session._count.events}.`}
      </p>
    </>
  );
}
