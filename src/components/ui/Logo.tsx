// The mark is a player trail in five tiles: up, over, and on to the exit.
export function Logo({ onDark = false }: { onDark?: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      <svg viewBox="0 0 32 32" aria-hidden="true" className="size-7 shrink-0" shapeRendering="crispEdges">
        <path className={onDark ? "fill-lime" : "fill-ink"} d="M4 0h24v4h4v24h-4v4H4v-4H0V4h4z" />
        <path className={onDark ? "fill-ink" : "fill-lime"} d="M6 20h4v4H6zM10 16h4v4h-4zM14 12h4v4h-4zM18 16h4v4h-4zM22 8h4v8h-4z" />
      </svg>
      <span className="display text-[17px] leading-none">PlaytestIQ</span>
    </span>
  );
}
