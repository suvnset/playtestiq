import { PrismaClient } from "@prisma/client";

// creates a standalone prisma client for this script
const prisma = new PrismaClient();

// event names used to make demo dashboard data
const eventNames = [
  "game_started",
  "level_started",
  "coin_collected",
  "player_died",
  "checkpoint_reached",
  "level_completed",
];

async function main() {
  // create or update the demo project used by the dashboard
  const project = await prisma.project.upsert({
    where: {
      apiKey: "demo_api_key",
    },
    update: {
      name: "Demo Platformer",
    },
    create: {
      name: "Demo Platformer",
      apiKey: "demo_api_key",
    },
  });

  // clear old demo events so each seed run starts fresh
  await prisma.event.deleteMany({
    where: {
      projectId: project.id,
    },
  });

  // clear old demo sessions after events are removed
  await prisma.session.deleteMany({
    where: {
      projectId: project.id,
    },
  });

  // clear old demo players after sessions are removed
  await prisma.player.deleteMany({
    where: {
      projectId: project.id,
    },
  });

  // create ten fake players with one session each
  for (let i = 1; i <= 10; i++) {
    const player = await prisma.player.upsert({
      where: {
        projectId_externalPlayerId: {
          projectId: project.id,
          externalPlayerId: `player_${i}`,
        },
      },
      update: {
        lastSeenAt: new Date(),
      },
      create: {
        projectId: project.id,
        externalPlayerId: `player_${i}`,
      },
    });

    // create a stable session id for each fake player
    const session = await prisma.session.upsert({
      where: {
        projectId_externalSessionId: {
          projectId: project.id,
          externalSessionId: `session_${i}`,
        },
      },
      update: {},
      create: {
        projectId: project.id,
        playerId: player.id,
        externalSessionId: `session_${i}`,
      },
    });

    // create twenty random events for this session
    for (let j = 0; j < 20; j++) {
      const eventName =
        eventNames[Math.floor(Math.random() * eventNames.length)];

      // save one random gameplay event for the demo dashboard
      await prisma.event.create({
        data: {
          projectId: project.id,
          playerId: player.id,
          sessionId: session.id,
          eventName,
          properties: {
            level: Math.floor(Math.random() * 5) + 1,
            x: Math.floor(Math.random() * 100),
            y: Math.floor(Math.random() * 100),
          },
        },
      });
    }
  }

  console.log("Seeded demo analytics data.");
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
