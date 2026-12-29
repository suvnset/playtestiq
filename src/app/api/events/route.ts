import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { trackEventSchema } from "@/lib/validators";

class SessionConflictError extends Error {}

export async function POST(request: Request) {
  let body: unknown;

  // A malformed JSON body is a client error, not a database/server failure.
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Request body must be valid JSON" },
      { status: 400 }
    );
  }

  try {
    // validate the body before it reaches the database
    const parsed = trackEventSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Invalid event payload",
          details: parsed.error.flatten(),
        },
        { status: 400 }
      );
    }

    const { apiKey, playerId, sessionId, eventName, properties, timestamp } =
      parsed.data;

    // find the project that owns the submitted api key
    const project = await prisma.project.findUnique({
      where: { apiKey },
    });

    if (!project) {
      return NextResponse.json(
        { error: "Invalid API key" },
        { status: 401 }
      );
    }

    const timestampDate = timestamp ? new Date(timestamp) : new Date();

    // Save the player, session, and event together, so a failure saves none of them.
    const eventId = await prisma.$transaction(async (transaction) => {
      // Games often send several events at once. skipDuplicates lets a new player's
      // or session's first events race each other without failing.
      await transaction.player.createMany({
        data: {
          projectId: project.id,
          externalPlayerId: playerId,
          firstSeenAt: timestampDate,
          lastSeenAt: timestampDate,
        },
        skipDuplicates: true,
      });
      const player = await transaction.player.findUniqueOrThrow({
        where: {
          projectId_externalPlayerId: { projectId: project.id, externalPlayerId: playerId },
        },
      });

      // Older, delayed events should not move a player's last-seen time backwards.
      await transaction.player.updateMany({
        where: { id: player.id, lastSeenAt: { lt: timestampDate } },
        data: { lastSeenAt: timestampDate },
      });

      let playSessionId: string | undefined;

      // attach the event to a session when the client sends one
      if (sessionId) {
        await transaction.session.createMany({
          data: {
            projectId: project.id,
            playerId: player.id,
            externalSessionId: sessionId,
            startedAt: timestampDate,
          },
          skipDuplicates: true,
        });
        const session = await transaction.session.findUniqueOrThrow({
          where: {
            projectId_externalSessionId: { projectId: project.id, externalSessionId: sessionId },
          },
        });

        // A session belongs to one player for its full lifetime. Throwing undoes
        // everything above, so a refused event does not leave a player behind.
        if (session.playerId !== player.id) throw new SessionConflictError();
        playSessionId = session.id;
      }

      // save the validated gameplay event
      const event = await transaction.event.create({
        data: {
          projectId: project.id,
          playerId: player.id,
          sessionId: playSessionId,
          eventName,
          properties,
          timestamp: timestampDate,
        },
      });
      return event.id;
    });

    // send back the new event id so clients can confirm the write
    return NextResponse.json({ success: true, eventId });
  } catch (error) {
    if (error instanceof SessionConflictError) {
      return NextResponse.json(
        { error: "Session ID is already associated with a different player" },
        { status: 409 }
      );
    }

    // log unexpected errors for local debugging
    console.error(error);

    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
