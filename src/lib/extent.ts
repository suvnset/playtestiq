export type Extent = { minX: number; minY: number; width: number; height: number };

// Picks round map bounds that hold every position a level has reported.
export function createExtent(minX: number, maxX: number, minY: number, maxY: number): Extent {
  const span = Math.max(maxX - minX, maxY - minY, 1);
  const step = Math.pow(10, Math.floor(Math.log10(span))) / 10;
  const left = minX >= 0 && minX < span ? 0 : Math.floor(minX / step) * step;
  const top = minY >= 0 && minY < span ? 0 : Math.floor(minY / step) * step;
  let width = Math.max(Math.ceil((maxX - left) / step) * step, step);
  let height = Math.max(Math.ceil((maxY - top) / step) * step, step);

  // keep very long or very tall levels readable
  width = Math.max(width, height * 0.8);
  height = Math.max(height, width * 0.36);
  return { minX: left, minY: top, width, height };
}

export function extentOf(points: { x: number; y: number }[]) {
  if (points.length === 0) return createExtent(0, 100, 0, 100);
  const xs = points.map((point) => point.x);
  const ys = points.map((point) => point.y);
  return createExtent(Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys));
}

export const CELLS_ACROSS = 32;

export function cellSize(extent: Extent) {
  return Math.max(extent.width, extent.height) / CELLS_ACROSS;
}
