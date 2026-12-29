import type { Metadata } from "next";
import Link from "next/link";
import { NoProject } from "@/components/dashboard/NoProject";
import { EmptyState } from "@/components/ui/EmptyState";
import { PageHeader } from "@/components/ui/PageHeader";
import { Pagination } from "@/components/ui/Pagination";
import { SearchForm } from "@/components/ui/SearchForm";
import { getPlayers, PAGE_SIZE } from "@/lib/analytics";
import { formatNumber, formatRelativeDate } from "@/lib/format";
import { getCurrentProject } from "@/lib/projects";
import { firstParam, parsePage, parseRange, withParams, type SearchParams } from "@/lib/range";

export const metadata: Metadata = { title: "Players" };

export default async function PlayersPage({ searchParams }: { searchParams: SearchParams }) {
  const project = await getCurrentProject();
  if (!project) return <NoProject />;

  const params = await searchParams;
  const range = parseRange(params.range);
  const page = parsePage(params.page);
  const search = firstParam(params.q)?.trim() ?? "";
  const { rows, total } = await getPlayers(project.id, range, { search, page });
  const path = "/dashboard/players";

  return (
    <>
      <PageHeader title="Players">Everyone who played {range.phrase}, most recent first.</PageHeader>
      <div className="mt-7 mb-5">
        <SearchForm action={path} label="Player ID" defaultValue={search} hidden={{ range: firstParam(params.range) }} />
      </div>
      {rows.length > 0 ? (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-left">
            <thead>
              <tr className="border-b border-ink text-sm text-soft">
                <th className="py-2 pr-4 font-semibold">Player</th>
                <th className="py-2 pr-4 text-right font-semibold">Sessions</th>
                <th className="py-2 pr-4 text-right font-semibold">Levels cleared</th>
                <th className="py-2 pr-4 text-right font-semibold">Deaths</th>
                <th className="py-2 pr-4 text-right font-semibold">Events</th>
                <th className="py-2 text-right font-semibold">Last seen</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((player) => (
                <tr key={player.id} className="border-b border-line transition-colors hover:bg-panel">
                  <th scope="row" className="py-3 pr-4 font-bold">
                    <Link
                      href={withParams("/dashboard/sessions", { q: player.externalPlayerId, range: range.value })}
                      className="underline decoration-stone decoration-2 underline-offset-4 hover:text-rust hover:decoration-rust"
                    >
                      {player.externalPlayerId}
                    </Link>
                  </th>
                  <td className="py-3 pr-4 text-right tabular-nums">{player.sessions}</td>
                  <td className="py-3 pr-4 text-right tabular-nums">{player.levelsCleared}</td>
                  <td className={`py-3 pr-4 text-right tabular-nums ${player.deaths > 0 ? "font-bold text-rust" : "text-soft"}`}>{player.deaths}</td>
                  <td className="py-3 pr-4 text-right tabular-nums">{formatNumber(player.events)}</td>
                  <td className="py-3 text-right whitespace-nowrap text-soft">{formatRelativeDate(player.lastSeen)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState title={search ? `No players match "${search}"` : `No players ${range.phrase}`} href={withParams(path, { range: "all" })} action="Show every player">
          {search ? "Check the ID, or widen the time range." : "Players appear with their first event."}
        </EmptyState>
      )}
      <Pagination page={page} pageSize={PAGE_SIZE} total={total} hrefFor={(next) => withParams(path, { q: search, range: range.value, page: next })} />
    </>
  );
}
