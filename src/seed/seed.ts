import { Prisma, PrismaClient } from "@prisma/client";
import { course, createRandom, simulateLevel } from "../lib/demo-course";

// creates a standalone prisma client for this script
const prisma = new PrismaClient();

const PLAYER_COUNT = 72;
const DAYS = 21;
const DAY_MS = 24 * 60 * 60 * 1000;

async function main() {
  // the same seed produces the same playtest, shifted so it ends today
  const random = createRandom(20260704);
  const now = Date.now();

  // The demo belongs to the oldest account. Without one, the first person to sign up gets it.
  const firstUser = await prisma.user.findFirst({ orderBy: { createdAt: "asc" }, select: { id: true } });

  // create or update the demo project used by the dashboard
  const project = await prisma.project.upsert({
    where: { apiKey: "demo_api_key" },
    update: { name: "Demo Platformer" },
    create: { name: "Demo Platformer", apiKey: "demo_api_key" },
  });
  if (!project.ownerId && firstUser) {
    await prisma.project.update({ where: { id: project.id }, data: { ownerId: firstUser.id } });
  }

  // clear old demo data so each seed run starts fresh
  await prisma.event.deleteMany({ where: { projectId: project.id } });
  await prisma.session.deleteMany({ where: { projectId: project.id } });
  await prisma.player.deleteMany({ where: { projectId: project.id } });

  let sessionNumber = 0;
  let eventCount = 0;

  for (let i = 1; i <= PLAYER_COUNT; i++) {
    const skill = 0.75 + random() * 0.9;
    // more players join in the final week than in the earlier rounds
    const joinedDaysAgo = Math.pow(random(), 1.5) * (DAYS - 1);
    const sessionCount = 1 + Math.floor(random() * 3);

    let nextLevel = 0;
    let gaveUp = false;
    let startedAt = now - joinedDaysAgo * DAY_MS - 60 * 60 * 1000;
    const sessions: {
      externalSessionId: string;
      startedAt: Date;
      endedAt: Date;
      events: { eventName: string; timestamp: Date; properties: Prisma.InputJsonObject }[];
    }[] = [];

    for (let s = 0; s < sessionCount && !gaveUp && nextLevel < course.length; s++) {
      if (startedAt > now - 30 * 60 * 1000) break;

      const events = [
        {
          eventName: "game_started",
          timestamp: new Date(startedAt),
          properties: { build: startedAt > now - 7 * DAY_MS ? "0.4.0" : "0.3.2" },
        },
      ] as (typeof sessions)[number]["events"];
      let clock = startedAt + 4000;
      const levelsThisSession = 1 + Math.floor(random() * 3);

      for (let attempt = 0; attempt < levelsThisSession && nextLevel < course.length; attempt++) {
        const run = simulateLevel(course[nextLevel], random, {
          skill,
          patience: 2 + Math.floor(random() * 4),
        });
        for (const event of run.events) {
          events.push({
            eventName: event.name,
            timestamp: new Date(clock + event.at * 1000),
            properties: event.properties,
          });
        }
        clock += run.duration * 1000 + 5000;
        if (!run.completed) {
          // most players who hit a wall do not come back for another session
          if (random() < 0.7) gaveUp = true;
          break;
        }
        nextLevel += 1;
      }

      sessionNumber += 1;
      sessions.push({
        externalSessionId: `session_${sessionNumber}`,
        startedAt: new Date(startedAt),
        endedAt: events[events.length - 1].timestamp,
        events,
      });
      // come back between a few hours and three days later
      startedAt = clock + (0.2 + random() * 2.8) * DAY_MS;
    }

    const player = await prisma.player.create({
      data: {
        projectId: project.id,
        externalPlayerId: `player_${i}`,
        firstSeenAt: sessions[0].startedAt,
        lastSeenAt: sessions[sessions.length - 1].endedAt,
      },
    });

    for (const { externalSessionId, startedAt, endedAt, events } of sessions) {
      const session = await prisma.session.create({
        data: {
          projectId: project.id,
          playerId: player.id,
          externalSessionId,
          startedAt,
          endedAt,
          durationSeconds: Math.round((endedAt.getTime() - startedAt.getTime()) / 1000),
        },
      });
      await prisma.event.createMany({
        data: events.map((event) => ({
          ...event,
          projectId: project.id,
          playerId: player.id,
          sessionId: session.id,
        })),
      });
      eventCount += events.length;
    }
  }

  console.log(
    `Seeded ${PLAYER_COUNT} players, ${sessionNumber} sessions, and ${eventCount} events.`
  );
}

main()
  .then(async () => {
    // close the database connection after a successful seed
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    // print the error and close the connection before exiting
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
