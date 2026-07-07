import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const eventNames = [
  "game_started",
  "level_started",
  "coin_collected",
  "player_died",
  "checkpoint_reached",
  "level_completed",
];

async function main() {
  const project = await prisma.project.upsert({
    where: {
      apiKey: "demo_api_key",
    },
    update: {},
    create: {
      name: "Demo Platformer",
      apiKey: "demo_api_key",
    },
  });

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

    for (let j = 0; j < 20; j++) {
      const eventName =
        eventNames[Math.floor(Math.random() * eventNames.length)];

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
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });