import type { LevelMapData } from "@/lib/analytics";
import { cellSize } from "@/lib/extent";
import { createProjection, MapSurface } from "@/components/maps/MapSurface";

// A still map for the overview: every trace of play in grey, deaths on top.
export function HotspotMap({ data, label }: { data: LevelMapData; label: string }) {
  const { scale } = createProjection(data.extent);
  const size = cellSize(data.extent) * scale;
  const deaths = data.layers.find((layer) => layer.eventName === "player_died")?.cells ?? [];
  const traces = new Set(
    data.layers
      .filter((layer) => layer.eventName !== "player_died")
      .flatMap((layer) => layer.cells.map((cell) => `${cell.column}:${cell.row}`))
  );
  const max = Math.max(1, ...deaths.map((cell) => cell.count));

  return (
    <MapSurface extent={data.extent} label={label}>
      {[...traces].map((key) => {
        const [column, row] = key.split(":").map(Number);
        return <rect key={key} x={column * size + 1} y={row * size + 1} width={size - 2} height={size - 2} fill="#4b6054" />;
      })}
      {deaths.map((cell) => (
        <rect
          key={`${cell.column}:${cell.row}`}
          x={cell.column * size + 1}
          y={cell.row * size + 1}
          width={size - 2}
          height={size - 2}
          className="fill-coral"
          fillOpacity={0.35 + 0.65 * (cell.count / max)}
        />
      ))}
    </MapSurface>
  );
}
