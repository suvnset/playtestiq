import { cache } from "react";
import { Prisma } from "@prisma/client";
import { cellSize, createExtent, type Extent } from "@/lib/extent";
import { prisma } from "@/lib/prisma";
import type { Range } from "@/lib/range";
import { rangeStart } from "@/lib/range";

// Event names the level reports understand. Everything else still shows up in
// the event log, sessions, and totals.
export const LEVEL_COMPLETED = "level_completed";
export const PLAYER_DIED = "player_died";

// Timestamps are stored as UTC without a zone, so raw queries compare them as text casts.
const since = (date: Date) => Prisma.sql`${date.toISOString()}::text::timestamp`;
const hasLevel = Prisma.sql`jsonb_typeof(properties->'level') IN ('number', 'string') AND properties->>'level' <> ''`;
const hasPosition = Prisma.sql`jsonb_typeof(properties->'x') = 'number' AND jsonb_typeof(properties->'y') = 'number'`;
const x = Prisma.sql`(properties->>'x')::float8`;
const y = Prisma.sql`(properties->>'y')::float8`;

type Totals = { events: number; players: number; sessions: number; medianSession: number | null };

async function getTotals(projectId: string, from: Date, to: Date): Promise<Totals> {
  const [row] = await prisma.$queryRaw<Totals[]>`
    WITH scoped AS (
      SELECT "playerId", "sessionId", timestamp FROM "Event"
      WHERE "projectId" = ${projectId} AND timestamp >= ${since(from)} AND timestamp < ${since(to)}
    ), lengths AS (
      SELECT extract(epoch FROM max(timestamp) - min(timestamp))::float8 AS seconds
      FROM scoped WHERE "sessionId" IS NOT NULL GROUP BY "sessionId"
    )
    SELECT
      (SELECT count(*) FROM scoped)::int AS events,
      (SELECT count(DISTINCT "playerId") FROM scoped)::int AS players,
      (SELECT count(*) FROM lengths)::int AS sessions,
      (SELECT percentile_cont(0.5) WITHIN GROUP (ORDER BY seconds) FROM lengths)::float8 AS "medianSession"
  `;
  return row;
}

// Totals for the range, with the same-length period before it for comparison.
export async function getSummary(projectId: string, range: Range) {
  const from = rangeStart(range);
  // clients may send clocks that run slightly ahead of this server
  const to = new Date(Date.now() + 24 * 3600 * 1000);
  const [current, previous] = await Promise.all([
    getTotals(projectId, from, to),
    range.hours === null
      ? null
      : getTotals(projectId, new Date(from.getTime() - range.hours * 3600 * 1000), from),
  ]);
  return { current, previous };
}

export type LevelStats = {
  level: string;
  reached: number;
  cleared: number;
  deaths: number;
  medianClear: number | null;
};

export const getLevelStats = cache(async (projectId: string, range: Range) => {
  const rows = await prisma.$queryRaw<LevelStats[]>`
    SELECT
      properties->>'level' AS level,
      count(DISTINCT "playerId")::int AS reached,
      count(DISTINCT "playerId") FILTER (WHERE "eventName" = ${LEVEL_COMPLETED})::int AS cleared,
      count(*) FILTER (WHERE "eventName" = ${PLAYER_DIED})::int AS deaths,
      (percentile_cont(0.5) WITHIN GROUP (
        ORDER BY CASE WHEN jsonb_typeof(properties->'durationSeconds') = 'number'
          THEN (properties->>'durationSeconds')::float8 END
      ) FILTER (WHERE "eventName" = ${LEVEL_COMPLETED}))::float8 AS "medianClear"
    FROM "Event"
    WHERE "projectId" = ${projectId} AND timestamp >= ${since(rangeStart(range))} AND ${hasLevel}
    GROUP BY 1
  `;
  return rows.sort((a, b) => a.level.localeCompare(b.level, "en", { numeric: true }));
});

// The level that stopped the most players. Levels that almost nobody has
// reached are skipped, because one player would decide the result.
export function findWall(levels: LevelStats[]) {
  return levels
    .filter((level) => level.reached >= 3 && level.cleared < level.reached)
    .sort((a, b) => b.reached - b.cleared - (a.reached - a.cleared) || b.deaths - a.deaths)[0];
}

export type MapCell = { column: number; row: number; count: number; players: number };
export type MapLayer = { eventName: string; total: number; cells: MapCell[] };
export type LevelMapData = { extent: Extent; layers: MapLayer[] };

// Counts each event type per map cell, so the page stays small on busy levels.
export async function getLevelMap(projectId: string, level: string, range: Range): Promise<LevelMapData | null> {
  const scope = Prisma.sql`
    "projectId" = ${projectId} AND timestamp >= ${since(rangeStart(range))}
    AND ${hasLevel} AND properties->>'level' = ${level}`;

  // CASE keeps the cast away from rows whose coordinates are not numbers
  const points = Prisma.sql`
    SELECT "eventName", "playerId",
      CASE WHEN ${hasPosition} THEN ${x} END AS x,
      CASE WHEN ${hasPosition} THEN ${y} END AS y
    FROM "Event" WHERE ${scope}`;

  const [bounds] = await prisma.$queryRaw<
    { minX: number | null; maxX: number; minY: number; maxY: number }[]
  >`SELECT min(x) AS "minX", max(x) AS "maxX", min(y) AS "minY", max(y) AS "maxY" FROM (${points}) AS points`;
  if (bounds.minX === null) return null;

  const extent = createExtent(bounds.minX, bounds.maxX, bounds.minY, bounds.maxY);
  const cell = cellSize(extent);
  // positions exactly on the far edge belong to the last cell
  const lastColumn = Math.ceil(extent.width / cell) - 1;
  const lastRow = Math.ceil(extent.height / cell) - 1;
  const rows = await prisma.$queryRaw<(MapCell & { eventName: string })[]>`
    SELECT "eventName",
      least(floor((x - ${extent.minX}::float8) / ${cell}::float8), ${lastColumn}::float8)::int AS "column",
      least(floor((y - ${extent.minY}::float8) / ${cell}::float8), ${lastRow}::float8)::int AS "row",
      count(*)::int AS count,
      count(DISTINCT "playerId")::int AS players
    FROM (${points}) AS points WHERE x IS NOT NULL
    GROUP BY 1, 2, 3
  `;

  const layers = new Map<string, MapLayer>();
  for (const { eventName, ...rest } of rows) {
    const layer = layers.get(eventName) ?? { eventName, total: 0, cells: [] };
    layer.total += rest.count;
    layer.cells.push(rest);
    layers.set(eventName, layer);
  }
  return {
    extent,
    // deaths first, because they are the reason most people open the map
    layers: [...layers.values()].sort(
      (a, b) =>
        Number(b.eventName === PLAYER_DIED) - Number(a.eventName === PLAYER_DIED) || b.total - a.total
    ),
  };
}

export async function getEventCounts(projectId: string, range: Range) {
  const rows = await prisma.event.groupBy({
    by: ["eventName"],
    where: { projectId, timestamp: { gte: rangeStart(range) } },
    _count: { eventName: true },
    orderBy: { _count: { eventName: "desc" } },
  });
  return rows.map((row) => ({ eventName: row.eventName, count: row._count.eventName }));
}

export type VolumePoint = { label: string; events: number };

// Event counts per hour for a day, per day for a month, and per week beyond that.
export async function getVolume(projectId: string, range: Range): Promise<{ unit: string; points: VolumePoint[] }> {
  const rows = await prisma.$queryRaw<{ hour: Date; count: number }[]>`
    SELECT date_trunc('hour', timestamp) AS hour, count(*)::int AS count
    FROM "Event"
    WHERE "projectId" = ${projectId} AND timestamp >= ${since(rangeStart(range))}
    GROUP BY 1 ORDER BY 1
  `;
  if (rows.length === 0) return { unit: "day", points: [] };

  const now = new Date();
  const first = range.hours === null ? rows[0].hour : rangeStart(range);
  const days = (now.getTime() - first.getTime()) / 86400000;
  const unit = range.value === "24h" ? "hour" : days > 45 ? "week" : "day";

  const floor = (date: Date) => {
    const start = new Date(date);
    if (unit === "hour") start.setMinutes(0, 0, 0);
    else start.setHours(0, 0, 0, 0);
    if (unit === "week") start.setDate(start.getDate() - start.getDay());
    return start;
  };
  const format = new Intl.DateTimeFormat(
    "en-US",
    unit === "hour" ? { hour: "numeric" } : { month: "short", day: "numeric" }
  );

  const counts = new Map<number, number>();
  for (const row of rows) {
    const key = floor(row.hour).getTime();
    counts.set(key, (counts.get(key) ?? 0) + row.count);
  }

  const points: VolumePoint[] = [];
  const cursor = floor(first);
  // the cap only matters when a client has sent a wildly wrong date
  while (cursor <= now && points.length < 520) {
    points.push({ label: format.format(cursor), events: counts.get(cursor.getTime()) ?? 0 });
    if (unit === "hour") cursor.setHours(cursor.getHours() + 1);
    else cursor.setDate(cursor.getDate() + (unit === "week" ? 7 : 1));
  }
  return { unit, points };
}

export type SessionRow = {
  id: string;
  externalSessionId: string;
  externalPlayerId: string;
  firstEvent: Date;
  seconds: number;
  events: number;
  deaths: number;
  lastLevel: string | null;
  lastEvent: string;
};

export const PAGE_SIZE = 20;

// Escapes LIKE wildcards, so searching for "player_1" matches the underscore itself.
const contains = (search: string) => `%${search.replace(/[\\%_]/g, "\\$&")}%`;

export async function getSessions(
  projectId: string,
  range: Range,
  { search = "", page = 1, take = PAGE_SIZE }: { search?: string; page?: number; take?: number } = {}
) {
  const where = Prisma.sql`
    e."projectId" = ${projectId} AND e.timestamp >= ${since(rangeStart(range))}
    ${search ? Prisma.sql`AND (p."externalPlayerId" ILIKE ${contains(search)} OR s."externalSessionId" ILIKE ${contains(search)})` : Prisma.empty}`;
  const from = Prisma.sql`"Event" e JOIN "Session" s ON s.id = e."sessionId" JOIN "Player" p ON p.id = s."playerId"`;

  const [rows, [{ total }]] = await Promise.all([
    prisma.$queryRaw<SessionRow[]>`
      SELECT s.id, s."externalSessionId", p."externalPlayerId",
        min(e.timestamp) AS "firstEvent",
        extract(epoch FROM max(e.timestamp) - min(e.timestamp))::float8 AS seconds,
        count(*)::int AS events,
        count(*) FILTER (WHERE e."eventName" = ${PLAYER_DIED})::int AS deaths,
        (array_agg(e.properties->>'level' ORDER BY e.timestamp DESC) FILTER (WHERE e.properties->>'level' IS NOT NULL))[1] AS "lastLevel",
        (array_agg(e."eventName" ORDER BY e.timestamp DESC))[1] AS "lastEvent"
      FROM ${from} WHERE ${where}
      GROUP BY s.id, p.id ORDER BY 4 DESC
      LIMIT ${take} OFFSET ${(page - 1) * take}
    `,
    prisma.$queryRaw<{ total: number }[]>`SELECT count(DISTINCT s.id)::int AS total FROM ${from} WHERE ${where}`,
  ]);
  return { rows, total };
}

export type PlayerRow = {
  id: string;
  externalPlayerId: string;
  sessions: number;
  events: number;
  deaths: number;
  levelsCleared: number;
  lastSeen: Date;
};

export async function getPlayers(
  projectId: string,
  range: Range,
  { search = "", page = 1 }: { search?: string; page?: number } = {}
) {
  const where = Prisma.sql`
    e."projectId" = ${projectId} AND e.timestamp >= ${since(rangeStart(range))}
    ${search ? Prisma.sql`AND p."externalPlayerId" ILIKE ${contains(search)}` : Prisma.empty}`;

  const [rows, [{ total }]] = await Promise.all([
    prisma.$queryRaw<PlayerRow[]>`
      SELECT p.id, p."externalPlayerId",
        count(DISTINCT e."sessionId")::int AS sessions,
        count(*)::int AS events,
        count(*) FILTER (WHERE e."eventName" = ${PLAYER_DIED})::int AS deaths,
        count(DISTINCT e.properties->>'level') FILTER (WHERE e."eventName" = ${LEVEL_COMPLETED})::int AS "levelsCleared",
        max(e.timestamp) AS "lastSeen"
      FROM "Event" e JOIN "Player" p ON p.id = e."playerId" WHERE ${where}
      GROUP BY p.id ORDER BY "lastSeen" DESC
      LIMIT ${PAGE_SIZE} OFFSET ${(page - 1) * PAGE_SIZE}
    `,
    prisma.$queryRaw<{ total: number }[]>`
      SELECT count(DISTINCT p.id)::int AS total
      FROM "Event" e JOIN "Player" p ON p.id = e."playerId" WHERE ${where}`,
  ]);
  return { rows, total };
}

// The filter shared by the event log and its CSV export.
export function eventWhere(
  projectId: string,
  range: Range,
  { eventName, player }: { eventName?: string; player?: string }
): Prisma.EventWhereInput {
  return {
    projectId,
    timestamp: { gte: rangeStart(range) },
    ...(eventName ? { eventName } : {}),
    ...(player ? { player: { externalPlayerId: { contains: player, mode: "insensitive" } } } : {}),
  };
}

export function getLastEvent(projectId: string) {
  return prisma.event.findFirst({
    where: { projectId },
    orderBy: { timestamp: "desc" },
    select: { timestamp: true },
  });
}

// The densest 3 by 3 block of tiles for one event type, with its centre in game units.
export function findCluster(map: LevelMapData, eventName: string) {
  const layer = map.layers.find((item) => item.eventName === eventName);
  if (!layer) return null;

  const size = cellSize(map.extent);
  const [best] = layer.cells
    .map((center) => ({
      center,
      count: layer.cells
        .filter((cell) => Math.abs(cell.column - center.column) <= 1 && Math.abs(cell.row - center.row) <= 1)
        .reduce((sum, cell) => sum + cell.count, 0),
    }))
    .sort((a, b) => b.count - a.count || b.center.count - a.center.count);

  return {
    count: best.count,
    total: layer.total,
    x: Math.round(map.extent.minX + (best.center.column + 0.5) * size),
    y: Math.round(map.extent.minY + (best.center.row + 0.5) * size),
  };
}
