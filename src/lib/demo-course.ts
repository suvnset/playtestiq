// The demo game: five small platformer levels and a simulated player.
// The seed script uses it to fill the database, and the home page uses it to
// draw sample runs, so both always show the same levels.

export const COURSE_WIDTH = 160;
export const COURSE_HEIGHT = 90;
export const TILE = 5;

type Hazard = {
  x: number;
  // chance that an average player dies here on one attempt
  risk: number;
  cause: "fell" | "spikes" | "crusher";
};

export type CourseLevel = {
  level: number;
  // one character per tile column: ground height in tiles, "." for a pit
  ground: string;
  hazards: Hazard[];
  checkpoints: number[];
};

export const course: CourseLevel[] = [
  {
    level: 1,
    ground: "3333334444555..5554443333.444555",
    hazards: [
      { x: 70, risk: 0.2, cause: "fell" },
      { x: 127, risk: 0.12, cause: "fell" },
    ],
    checkpoints: [85],
  },
  {
    level: 2,
    ground: "4444466668888..888666644..446666",
    hazards: [
      { x: 45, risk: 0.18, cause: "spikes" },
      { x: 70, risk: 0.28, cause: "fell" },
      { x: 125, risk: 0.2, cause: "fell" },
    ],
    checkpoints: [82, 112],
  },
  {
    level: 3,
    ground: "33335555777799....99977775555666",
    hazards: [
      { x: 42, risk: 0.18, cause: "spikes" },
      { x: 80, risk: 0.76, cause: "fell" },
      { x: 122, risk: 0.2, cause: "spikes" },
    ],
    checkpoints: [32, 102],
  },
  {
    level: 4,
    ground: "99998888..777755554444..66668888",
    hazards: [
      { x: 45, risk: 0.26, cause: "fell" },
      { x: 78, risk: 0.3, cause: "crusher" },
      { x: 115, risk: 0.32, cause: "fell" },
    ],
    checkpoints: [58, 100],
  },
  {
    level: 5,
    ground: "444466..8888aaaa..ccccaa..888888",
    hazards: [
      { x: 35, risk: 0.22, cause: "fell" },
      { x: 85, risk: 0.36, cause: "fell" },
      { x: 104, risk: 0.26, cause: "crusher" },
      { x: 125, risk: 0.32, cause: "fell" },
    ],
    checkpoints: [50, 96],
  },
];

export type Random = () => number;

// A small seeded generator, so sample runs are identical on every render.
export function createRandom(seed: number): Random {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

const round = (value: number) => Math.round(value * 10) / 10;

// y of the walking surface, or null above a pit. y grows downwards.
function groundAt(level: CourseLevel, x: number) {
  const column = Math.min(31, Math.max(0, Math.floor(x / TILE)));
  const tile = level.ground[column];
  return tile === "." ? null : COURSE_HEIGHT - parseInt(tile, 16) * TILE;
}

// Where a player's body is at x: on the ground, or on a jump arc over a pit.
export function routeAt(level: CourseLevel, x: number) {
  const ground = groundAt(level, x);
  if (ground !== null) return ground - 3;

  let left = Math.floor(x / TILE);
  let right = left;
  while (level.ground[left] === ".") left -= 1;
  while (level.ground[right] === ".") right += 1;

  const startX = (left + 1) * TILE;
  const endX = right * TILE;
  const startY = groundAt(level, startX - 1)! - 3;
  const endY = groundAt(level, endX + 1)! - 3;
  const progress = (x - startX) / (endX - startX);
  const jump = 6 + (endX - startX) * 0.5;
  return startY + (endY - startY) * progress - Math.sin(progress * Math.PI) * jump;
}

export type SimulatedEvent = {
  name: string;
  // seconds since the attempt began
  at: number;
  properties: Record<string, string | number>;
};

// Plays one level from start to finish, or until the player gives up.
export function simulateLevel(
  level: CourseLevel,
  random: Random,
  { skill = 1, patience = 6 }: { skill?: number; patience?: number } = {}
) {
  const events: SimulatedEvent[] = [];
  const pace = 1.5 + random() * 1.1;
  const start = 6;
  const end = 154;
  let time = 0;
  let deaths = 0;
  let checkpoint = start;
  let x = start;

  const mark = (name: string, atX: number, atY: number, extra = {}) =>
    events.push({
      name,
      at: round(time),
      properties: { level: level.level, x: round(atX), y: round(atY), ...extra },
    });

  const coins = Array.from({ length: 11 }, (_, index) => ({
    x: 16 + index * 13 + (random() - 0.5) * 3,
    taken: false,
  }));
  const reached = new Set<number>();

  mark("level_started", start, routeAt(level, start));

  while (x < end) {
    // everything the player can meet between here and the exit, nearest first
    const from = x;
    const stops = [
      ...coins.filter((coin) => !coin.taken && coin.x > from).map((coin) => ({ kind: "coin" as const, x: coin.x, coin })),
      ...level.checkpoints.filter((point) => !reached.has(point) && point > from).map((point) => ({ kind: "checkpoint" as const, x: point })),
      ...level.hazards.filter((hazard) => hazard.x > from).map((hazard) => ({ kind: "hazard" as const, x: hazard.x, hazard })),
    ].sort((a, b) => a.x - b.x);

    const stop = stops[0];
    if (!stop) break;

    time += (stop.x - x) / pace + random() * 0.8;
    x = stop.x;

    if (stop.kind === "coin") {
      stop.coin.taken = true;
      if (random() < 0.86) mark("coin_collected", x, routeAt(level, x) - 1 - random() * 2);
      continue;
    }

    if (stop.kind === "checkpoint") {
      reached.add(stop.x);
      checkpoint = stop.x;
      mark("checkpoint_reached", x, routeAt(level, x));
      continue;
    }

    // each death teaches a little, so later attempts are slightly safer
    const risk = Math.min(0.9, (stop.hazard.risk / skill) * Math.pow(0.95, deaths));
    if (random() >= risk) continue;

    deaths += 1;
    const inPit = stop.hazard.cause === "fell";
    const deathX = x + (random() + random() - 1) * (inPit ? 7 : 3);
    const deathY = inPit ? 76 + random() * 11 : routeAt(level, x) + random() * 2;
    mark("player_died", deathX, deathY, { cause: stop.hazard.cause });

    if (deaths >= patience) return { events, completed: false, deaths, duration: time };

    time += 2.5;
    x = checkpoint;
    mark("player_respawned", x, routeAt(level, x));
  }

  time += (end - x) / pace;
  mark("level_completed", end, routeAt(level, end), {
    durationSeconds: Math.round(time),
    deaths,
  });
  return { events, completed: true, deaths, duration: time };
}
