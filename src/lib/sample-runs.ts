import type { ReplayEvent } from "@/components/maps/SessionReplay";
import { course, createRandom, routeAt, simulateLevel } from "@/lib/demo-course";

const level = course[2];

type Point = { x: number; y: number };
export type SampleLife = { points: Point[]; death: Point | null };

// Follows the level's route between two points, so sample trails hug the ground.
function walk(from: number, to: number, lift: number): Point[] {
  const points: Point[] = [];
  for (let x = from; x < to; x += 2) points.push({ x, y: routeAt(level, x) - lift });
  return points;
}

// Forty simulated players on level 3, split into one trail per life.
export function createSampleRuns(count = 40) {
  const random = createRandom(311);
  const lives: SampleLife[] = [];
  let cleared = 0;

  for (let i = 0; i < count; i++) {
    const run = simulateLevel(level, random, { skill: 0.8 + random() * 0.7, patience: 1 + Math.floor(random() * 3) });
    const lift = random() * 5;
    let start = 6;
    for (const event of run.events) {
      const x = Number(event.properties.x);
      const y = Number(event.properties.y);
      if (event.name === "player_died") {
        lives.push({ points: [...walk(start, x, lift), { x, y }], death: { x, y } });
      } else if (event.name === "player_respawned") {
        start = x;
      }
    }
    if (run.completed) {
      cleared += 1;
      lives.push({ points: walk(start, 154, lift), death: null });
    }
  }
  return { level, lives, players: count, cleared };
}

// One stubborn player on the same level, for the replay on the home page.
export function createSampleReplay(): ReplayEvent[] {
  for (let seed = 1; ; seed++) {
    const run = simulateLevel(level, createRandom(seed), { skill: 0.8, patience: 9 });
    if (!run.completed || run.deaths !== 4) continue;
    return run.events.map((event, index) => ({
      id: String(index),
      name: event.name,
      at: event.at,
      level: String(event.properties.level),
      x: Number(event.properties.x),
      y: Number(event.properties.y),
    }));
  }
}
