import Link from "next/link";
import type { LevelStats } from "@/lib/analytics";
import { formatDuration, formatLevel, formatPercent } from "@/lib/format";
import { withParams } from "@/lib/range";

// One row per level: how many players got here, and how many are stuck.
export function LevelTable({ levels, range, selected }: { levels: LevelStats[]; range: string; selected?: string }) {
  const most = Math.max(1, ...levels.map((level) => level.reached));

  return (
    <div>
      <div className="mb-3 flex gap-5 text-sm text-soft">
        <span className="flex items-center gap-2"><span className="size-3 bg-stone" />Cleared it</span>
        <span className="flex items-center gap-2"><span className="size-3 bg-rust" />Reached it, not cleared</span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-left">
          <thead>
            <tr className="border-b border-ink text-sm text-soft">
              <th className="w-28 py-2 pr-4 font-semibold">Level</th>
              <th className="py-2 pr-6 font-semibold">Players</th>
              <th className="w-24 py-2 pr-4 text-right font-semibold">Cleared</th>
              <th className="w-32 py-2 pr-4 text-right font-semibold">Deaths / player</th>
              <th className="w-28 py-2 text-right font-semibold">Median clear</th>
            </tr>
          </thead>
          <tbody>
            {levels.map((level) => {
              const stuck = level.reached - level.cleared;
              return (
                <tr key={level.level} className={`border-b border-line ${level.level === selected ? "bg-panel" : ""}`}>
                  <th scope="row" className="py-3 pr-4 font-bold">
                    <Link
                      href={withParams("/dashboard/levels", { level: level.level, range })}
                      scroll={false}
                      aria-current={level.level === selected ? "true" : undefined}
                      className="underline decoration-stone decoration-2 underline-offset-4 hover:text-rust hover:decoration-rust"
                    >
                      {formatLevel(level.level)}
                    </Link>
                  </th>
                  <td className="py-3 pr-6">
                    <span className="flex items-center gap-[2px]">
                      {level.cleared > 0 && <span className="h-5 bg-stone" style={{ width: `${(level.cleared / most) * 78}%` }} />}
                      {stuck > 0 && <span className="h-5 bg-rust" style={{ width: `${(stuck / most) * 78}%` }} />}
                      <span className="ml-2 text-sm whitespace-nowrap text-soft tabular-nums">
                        <strong className="text-ink">{level.reached}</strong>
                        {stuck > 0 && `, ${stuck} stuck`}
                      </span>
                    </span>
                  </td>
                  <td className="py-3 pr-4 text-right tabular-nums">{formatPercent(level.cleared, level.reached)}</td>
                  <td className="py-3 pr-4 text-right tabular-nums">{(level.deaths / level.reached).toFixed(1)}</td>
                  <td className="py-3 text-right tabular-nums">{level.medianClear === null ? "No data" : formatDuration(level.medianClear)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
