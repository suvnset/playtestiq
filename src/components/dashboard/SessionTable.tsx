import Link from "next/link";
import type { SessionRow } from "@/lib/analytics";
import { formatDuration, formatEventName, formatLevel, formatNumber, formatRelativeDate } from "@/lib/format";
import { withParams } from "@/lib/range";

export function SessionTable({ sessions, range }: { sessions: SessionRow[]; range: string }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[760px] text-left">
        <thead>
          <tr className="border-b border-ink text-sm text-soft">
            <th className="py-2 pr-4 font-semibold">Session</th>
            <th className="py-2 pr-4 font-semibold">Player</th>
            <th className="py-2 pr-4 font-semibold">Ended on</th>
            <th className="py-2 pr-4 text-right font-semibold">Length</th>
            <th className="py-2 pr-4 text-right font-semibold">Events</th>
            <th className="py-2 pr-4 text-right font-semibold">Deaths</th>
            <th className="py-2 text-right font-semibold">Started</th>
          </tr>
        </thead>
        <tbody>
          {sessions.map((session) => (
            <tr key={session.id} className="border-b border-line transition-colors hover:bg-panel">
              <th scope="row" className="py-3 pr-4 font-bold">
                <Link href={withParams(`/dashboard/sessions/${session.id}`, { range })} className="underline decoration-stone decoration-2 underline-offset-4 hover:text-rust hover:decoration-rust">
                  {session.externalSessionId}
                </Link>
              </th>
              <td className="py-3 pr-4">{session.externalPlayerId}</td>
              <td className="py-3 pr-4">
                {formatEventName(session.lastEvent)}
                {session.lastLevel && <span className="text-soft">, {formatLevel(session.lastLevel)}</span>}
              </td>
              <td className="py-3 pr-4 text-right tabular-nums">{formatDuration(session.seconds)}</td>
              <td className="py-3 pr-4 text-right tabular-nums">{formatNumber(session.events)}</td>
              <td className={`py-3 pr-4 text-right tabular-nums ${session.deaths > 0 ? "font-bold text-rust" : "text-soft"}`}>{session.deaths}</td>
              <td className="py-3 text-right whitespace-nowrap text-soft">{formatRelativeDate(session.firstEvent)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
