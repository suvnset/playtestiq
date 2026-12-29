import type { NextRequest } from "next/server";
import { eventWhere } from "@/lib/analytics";
import { prisma } from "@/lib/prisma";
import { getCurrentProject } from "@/lib/projects";
import { parseRange } from "@/lib/range";

const EXPORT_LIMIT = 50000;

// Quotes every cell, and stops spreadsheets from running player-sent text as a formula.
function cell(value: string) {
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return `"${safe.replaceAll('"', '""')}"`;
}

export async function GET(request: NextRequest) {
  const project = await getCurrentProject();
  if (!project) return new Response("No project", { status: 404 });

  const params = request.nextUrl.searchParams;
  const events = await prisma.event.findMany({
    where: eventWhere(project.id, parseRange(params.get("range") ?? undefined), {
      eventName: params.get("event") || undefined,
      player: params.get("player")?.trim() || undefined,
    }),
    orderBy: { timestamp: "desc" },
    take: EXPORT_LIMIT,
    include: { player: { select: { externalPlayerId: true } }, session: { select: { externalSessionId: true } } },
  });

  const rows = events.map((event) =>
    [
      event.timestamp.toISOString(),
      event.eventName,
      event.player.externalPlayerId,
      event.session?.externalSessionId ?? "",
      JSON.stringify(event.properties),
    ]
      .map(cell)
      .join(",")
  );

  return new Response(["timestamp,event,player,session,properties", ...rows].join("\r\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="playtestiq-events.csv"',
    },
  });
}
