import type { Metadata } from "next";
import Link from "next/link";
import { Download } from "lucide-react";
import { NoProject } from "@/components/dashboard/NoProject";
import { EmptyState } from "@/components/ui/EmptyState";
import { PageHeader } from "@/components/ui/PageHeader";
import { Pagination } from "@/components/ui/Pagination";
import { SearchForm } from "@/components/ui/SearchForm";
import { field } from "@/components/ui/styles";
import { eventWhere, getEventCounts, PLAYER_DIED } from "@/lib/analytics";
import { formatDateTime, formatEventName, formatNumber } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { getCurrentProject } from "@/lib/projects";
import { firstParam, parsePage, parseRange, withParams, type SearchParams } from "@/lib/range";

export const metadata: Metadata = { title: "Events" };

const EVENTS_PER_PAGE = 30;

export default async function EventsPage({ searchParams }: { searchParams: SearchParams }) {
  const project = await getCurrentProject();
  if (!project) return <NoProject />;

  const params = await searchParams;
  const range = parseRange(params.range);
  const page = parsePage(params.page);
  const eventName = firstParam(params.event) || undefined;
  const player = firstParam(params.player)?.trim() || undefined;
  const where = eventWhere(project.id, range, { eventName, player });
  const [events, total, counts] = await Promise.all([
    prisma.event.findMany({
      where,
      orderBy: [{ timestamp: "desc" }, { id: "desc" }],
      skip: (page - 1) * EVENTS_PER_PAGE,
      take: EVENTS_PER_PAGE,
      include: { player: { select: { externalPlayerId: true } }, session: { select: { id: true, externalSessionId: true } } },
    }),
    prisma.event.count({ where }),
    getEventCounts(project.id, range),
  ]);
  const path = "/dashboard/events";
  const filters = { event: eventName, player, range: range.value };

  return (
    <>
      <PageHeader title="Events">Every event exactly as your game sent it.</PageHeader>
      <div className="mt-7 mb-5 flex flex-wrap items-center justify-between gap-3">
        <SearchForm action={path} name="player" label="Player ID" defaultValue={player} hidden={{ range: firstParam(params.range) }}>
          <select key={eventName} name="event" defaultValue={eventName ?? ""} aria-label="Event type" className={`${field} max-w-full`}>
            <option value="">All event types</option>
            {eventName && !counts.some((item) => item.eventName === eventName) && <option value={eventName}>{formatEventName(eventName)}</option>}
            {counts.map((item) => (
              <option key={item.eventName} value={item.eventName}>
                {formatEventName(item.eventName)} ({formatNumber(item.count)})
              </option>
            ))}
          </select>
        </SearchForm>
        {total > 0 && (
          <a href={withParams(`${path}/export`, filters)} download className="inline-flex h-10 items-center gap-2 border border-stone bg-panel px-4 text-sm font-semibold transition-colors hover:border-ink">
            <Download className="size-4" /> Export CSV
          </a>
        )}
      </div>
      {events.length > 0 ? (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-left">
            <thead>
              <tr className="border-b border-ink text-sm text-soft">
                <th className="py-2 pr-4 font-semibold">Event</th>
                <th className="py-2 pr-4 font-semibold">Player</th>
                <th className="py-2 pr-4 font-semibold">Session</th>
                <th className="py-2 pr-4 font-semibold">Properties</th>
                <th className="py-2 text-right font-semibold">Time</th>
              </tr>
            </thead>
            <tbody>
              {events.map((event) => (
                <tr key={event.id} className="border-b border-line align-top transition-colors hover:bg-panel">
                  <th scope="row" className="py-3 pr-4 font-bold whitespace-nowrap">
                    <span className={`mr-2.5 inline-block size-2 ${event.eventName === PLAYER_DIED ? "bg-rust" : "bg-stone"}`} />
                    {formatEventName(event.eventName)}
                  </th>
                  <td className="py-3 pr-4">{event.player.externalPlayerId}</td>
                  <td className="py-3 pr-4">
                    {event.session ? (
                      <Link href={withParams(`/dashboard/sessions/${event.session.id}`, { range: range.value })} className="underline decoration-stone decoration-2 underline-offset-4 hover:text-rust hover:decoration-rust">
                        {event.session.externalSessionId}
                      </Link>
                    ) : (
                      <span className="text-soft">None</span>
                    )}
                  </td>
                  <td className="py-3 pr-4 text-[15px] break-words text-soft">
                    {Object.entries((event.properties ?? {}) as Record<string, unknown>).map(([key, value]) => (
                      <span key={key} className="mr-3 inline-block">
                        {key} <span className="text-ink">{typeof value === "string" ? value : JSON.stringify(value)}</span>
                      </span>
                    ))}
                  </td>
                  <td className="py-3 text-right whitespace-nowrap text-soft">{formatDateTime(event.timestamp)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState title="No events match" href={withParams(path, { range: "all" })} action="Show every event">
          Clear the filters or choose a longer time range.
        </EmptyState>
      )}
      <Pagination page={page} pageSize={EVENTS_PER_PAGE} total={total} hrefFor={(next) => withParams(path, { ...filters, page: next })} />
    </>
  );
}
