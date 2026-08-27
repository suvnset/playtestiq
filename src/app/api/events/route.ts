import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { trackEventSchema } from "@/lib/validators";

export async function POST(request: Request) {
  try {
    // read the incoming json request body
    const body = await request.json();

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

    // create the player if needed or refresh when they were last seen
    const player = await prisma.player.upsert({
      where: {
        projectId_externalPlayerId: {
          projectId: project.id,
          externalPlayerId: playerId,
        },
      },
      update: {
        lastSeenAt: new Date(),
      },
      create: {
        projectId: project.id,
        externalPlayerId: playerId,
      },
    });

    let sessionRecord = null;

    // attach the event to a session when the client sends one
    if (sessionId) {
      sessionRecord = await prisma.session.upsert({
        where: {
          projectId_externalSessionId: {
            projectId: project.id,
            externalSessionId: sessionId,
          },
        },
        update: {},
        create: {
          projectId: project.id,
          playerId: player.id,
          externalSessionId: sessionId,
        },
      });
    }

    // save the validated gameplay event
    const event = await prisma.event.create({
      data: {
        projectId: project.id,
        playerId: player.id,
        sessionId: sessionRecord?.id,
        eventName,
        properties,
        timestamp: timestamp ? new Date(timestamp) : new Date(),
      },
    });

    // send back the new event id so clients can confirm the write
    return NextResponse.json({
      success: true,
      eventId: event.id,
    });
  } catch (error) {
    // log unexpected errors for local debugging
    console.error(error);

    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
