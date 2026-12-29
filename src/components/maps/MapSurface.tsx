import { useId } from "react";
import { cellSize, type Extent } from "@/lib/extent";

export const MAP_WIDTH = 1000;

// Converts a game position to a point on the drawn map.
export function createProjection(extent: Extent, flipY = false) {
  const scale = MAP_WIDTH / extent.width;
  const height = extent.height * scale;
  return {
    scale,
    height,
    x: (value: number) => Math.round((value - extent.minX) * scale * 10) / 10,
    y: (value: number) => {
      const top = (value - extent.minY) * scale;
      return Math.round((flipY ? height - top : top) * 10) / 10;
    },
  };
}

// The dark tile grid that every map in the app is drawn on.
export function MapSurface({ extent, label, children, className = "" }: {
  extent: Extent;
  label: string;
  children: React.ReactNode;
  className?: string;
}) {
  const id = useId();
  const { height, scale } = createProjection(extent);
  const cell = cellSize(extent) * scale;

  return (
    <svg viewBox={`0 0 ${MAP_WIDTH} ${height}`} role="img" aria-label={label} className={`block h-auto w-full bg-map ${className}`}>
      <defs>
        <pattern id={id} width={cell} height={cell} patternUnits="userSpaceOnUse">
          <path d={`M${cell} 0H0V${cell}`} fill="none" className="stroke-map-line" strokeWidth="1" />
        </pattern>
      </defs>
      <rect width={MAP_WIDTH} height={height} fill={`url(#${id})`} />
      {children}
    </svg>
  );
}

// A death: a pixel cross that stays legible at small sizes.
export function DeathMark({ x, y, size = 9, className = "", style }: { x: number; y: number; size?: number; className?: string; style?: React.CSSProperties }) {
  const u = size / 3;
  return (
    <path
      transform={`translate(${x} ${y})`}
      d={`M${-size} ${-size}h${2 * u}v${2 * u}h${2 * u}v${-2 * u}h${2 * u}v${2 * u}h${-2 * u}v${2 * u}h${2 * u}v${2 * u}h${-2 * u}v${-2 * u}h${-2 * u}v${2 * u}h${-2 * u}v${-2 * u}h${2 * u}v${-2 * u}h${-2 * u}z`}
      className={`fill-coral ${className}`}
      style={style}
    />
  );
}
