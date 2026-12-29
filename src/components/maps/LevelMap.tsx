"use client";

import { useState } from "react";
import type { LevelMapData, MapCell } from "@/lib/analytics";
import { cellSize } from "@/lib/extent";
import { formatEventName, formatNumber, plural } from "@/lib/format";
import { createProjection, MAP_WIDTH, MapSurface } from "@/components/maps/MapSurface";

const cellKey = (cell: MapCell) => `${cell.column}:${cell.row}`;

export function LevelMap({ data, title }: { data: LevelMapData; title: string }) {
  const [layerName, setLayerName] = useState(data.layers[0]?.eventName);
  const [flipY, setFlipY] = useState(false);
  const [active, setActive] = useState<string | null>(null);

  const layer = data.layers.find((item) => item.eventName === layerName) ?? data.layers[0];
  const { height, scale } = createProjection(data.extent);
  const size = cellSize(data.extent) * scale;
  const cells = [...layer.cells].sort((a, b) => b.count - a.count);
  const max = cells[0]?.count ?? 1;
  const isDeaths = layer.eventName === "player_died";
  const activeCell = cells.find((cell) => cellKey(cell) === active);

  // faint tiles for everything else that happened, so the level's shape shows
  const traces = new Map(
    data.layers.filter((item) => item !== layer).flatMap((item) => item.cells.map((cell) => [cellKey(cell), cell] as const))
  );

  const topOf = (cell: MapCell) => (flipY ? height - (cell.row + 1) * size : cell.row * size);
  const positionOf = (cell: MapCell) => {
    const unit = cellSize(data.extent);
    const at = (start: number, index: number) => Math.round((start + (index + 0.5) * unit) * 10) / 10;
    return `x ${at(data.extent.minX, cell.column)}, y ${at(data.extent.minY, cell.row)}`;
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_260px]">
      <div>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <div role="group" aria-label="Event shown on the map" className="flex flex-wrap gap-1.5">
            {data.layers.slice(0, 6).map((item) => (
              <button
                key={item.eventName}
                type="button"
                aria-pressed={item === layer}
                onClick={() => {
                  setLayerName(item.eventName);
                  setActive(null);
                }}
                className={`h-9 border px-3 text-sm font-semibold transition-colors ${
                  item === layer ? "border-ink bg-ink text-white" : "border-stone bg-panel text-soft hover:border-ink hover:text-ink"
                }`}
              >
                {formatEventName(item.eventName)}
              </button>
            ))}
          </div>
          <label className="flex h-9 cursor-pointer items-center gap-2 text-sm text-soft">
            <input type="checkbox" checked={flipY} onChange={(event) => setFlipY(event.target.checked)} className="size-4 accent-ink" />
            y points up
          </label>
        </div>

        <div className="relative">
          <div className="tile-corners">
            <MapSurface extent={data.extent} label={`${title}: ${plural(layer.total, "event")} of type ${formatEventName(layer.eventName)}. The busiest spots are listed beside the map.`}>
              {[...traces].map(([key, cell]) => (
                <rect key={key} x={cell.column * size + 1} y={topOf(cell) + 1} width={size - 2} height={size - 2} fill="#33463b" />
              ))}
              {cells.map((cell) => {
                const key = cellKey(cell);
                return (
                  <rect
                    key={key}
                    x={cell.column * size + 1}
                    y={topOf(cell) + 1}
                    width={size - 2}
                    height={size - 2}
                    className={isDeaths ? "fill-coral" : "fill-lime"}
                    fillOpacity={0.24 + 0.76 * (cell.count / max)}
                    stroke={key === active ? "#fff" : "none"}
                    strokeWidth="3"
                    onPointerEnter={() => setActive(key)}
                    onPointerLeave={() => setActive(null)}
                  />
                );
              })}
            </MapSurface>
          </div>
          {activeCell && (
            <div
              className="pointer-events-none absolute z-10 w-max -translate-x-1/2 -translate-y-full bg-white px-3 py-2 text-sm text-ink shadow-lg"
              style={{
                left: `${Math.min(88, Math.max(12, (((activeCell.column + 0.5) * size) / MAP_WIDTH) * 100))}%`,
                top: `calc(${(topOf(activeCell) / height) * 100}% - 6px)`,
              }}
            >
              <strong>{plural(activeCell.count, "event")}</strong> from {plural(activeCell.players, "player")}
            </div>
          )}
        </div>
        <div className="mt-2.5 flex items-center gap-2 text-sm text-soft">
          <span>1</span>
          <span
            aria-hidden="true"
            className="h-2.5 w-28"
            style={{ background: `linear-gradient(90deg, ${isDeaths ? "#51392d, #ff7958" : "#475731, #d6ef4f"})` }}
          />
          <span>{formatNumber(max)} per tile</span>
          <span aria-hidden="true" className="ml-4 size-2.5 bg-[#33463b]" />
          <span>Other events</span>
        </div>
      </div>

      <div>
        <h3 className="font-bold">Busiest spots</h3>
        <ol className="mt-2 border-t border-line">
          {cells.slice(0, 6).map((cell) => (
            <li
              key={cellKey(cell)}
              onPointerEnter={() => setActive(cellKey(cell))}
              onPointerLeave={() => setActive(null)}
              className={`flex items-baseline justify-between gap-3 border-b border-line py-2.5 ${cellKey(cell) === active ? "bg-panel" : ""}`}
            >
              <span className="text-[15px]">{positionOf(cell)}</span>
              <span className="text-sm text-soft tabular-nums">
                <strong className="text-ink">{formatNumber(cell.count)}</strong> from {plural(cell.players, "player")}
              </span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
