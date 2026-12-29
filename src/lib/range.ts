export const ranges = [
  { value: "24h", label: "24 hours", phrase: "in the last 24 hours", hours: 24 },
  { value: "7d", label: "7 days", phrase: "in the last 7 days", hours: 24 * 7 },
  { value: "30d", label: "30 days", phrase: "in the last 30 days", hours: 24 * 30 },
  { value: "all", label: "All time", phrase: "so far", hours: null },
] as const;

export type Range = (typeof ranges)[number];
export type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export const defaultRange = ranges[1];

export function firstParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export function parseRange(value: string | string[] | undefined): Range {
  return ranges.find((range) => range.value === firstParam(value)) ?? defaultRange;
}

export function parsePage(value: string | string[] | undefined) {
  const page = Number(firstParam(value));
  return Number.isInteger(page) && page > 0 && page < 100000 ? page : 1;
}

// The start of a range, or the epoch when it covers everything.
export function rangeStart(range: Range) {
  return range.hours === null ? new Date(0) : new Date(Date.now() - range.hours * 3600 * 1000);
}

// Builds a link that keeps the chosen range and drops empty values.
export function withParams(path: string, params: Record<string, string | number | undefined>) {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === "") continue;
    if (key === "range" && value === defaultRange.value) continue;
    if (key === "page" && value === 1) continue;
    query.set(key, String(value));
  }
  const text = query.toString();
  return text ? `${path}?${text}` : path;
}
