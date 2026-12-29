import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { POST } from "../src/app/api/events/route";
import { prisma } from "../src/lib/prisma";

// Runs the real endpoint against the database in DATABASE_URL, inside a
// throwaway project that is deleted at the end.
const apiKey = `test_${crypto.randomUUID()}`;
let projectId = "";

async function send(body: unknown) {
  const response = await POST(
    new Request("http://localhost/api/events", {
      method: "POST",
      body: typeof body === "string" ? body : JSON.stringify(body),
    })
  );
  return { status: response.status, body: await response.json() };
}

const event = (extra: object = {}) => ({ apiKey, playerId: "p1", eventName: "level_started", ...extra });
const countEvents = () => prisma.event.count({ where: { projectId } });

before(async () => {
  projectId = (await prisma.project.create({ data: { name: "API tests", apiKey } })).id;
});

after(async () => {
  await prisma.project.delete({ where: { id: projectId } });
  await prisma.$disconnect();
});

test("saves an event with its player, session and properties", async () => {
  const { status, body } = await send(
    event({ playerId: "saver", sessionId: "s-save", properties: { level: 3, x: 80.5, tags: ["a", null] } })
  );
  assert.equal(status, 200);

  const saved = await prisma.event.findUniqueOrThrow({
    where: { id: body.eventId },
    include: { player: true, session: true },
  });
  assert.equal(saved.player.externalPlayerId, "saver");
  assert.equal(saved.session?.externalSessionId, "s-save");
  assert.deepEqual(saved.properties, { level: 3, x: 80.5, tags: ["a", null] });
});

test("rejects bad requests without saving anything", async () => {
  const before = await countEvents();
  assert.equal((await send("{nope")).status, 400);
  assert.equal((await send(event({ eventName: "" }))).status, 400);
  assert.equal((await send(event({ timestamp: "yesterday" }))).status, 400);
  assert.equal((await send(event({ eventName: "a".repeat(201) }))).status, 400);
  assert.equal((await send(event({ playerId: "null\u0000byte" }))).status, 400);
  assert.equal((await send(event({ properties: { note: "null\u0000byte" } }))).status, 400);
  assert.equal((await send({ ...event(), apiKey: "not-a-key" })).status, 401);
  assert.equal(await countEvents(), before);
});

test("accepts timestamps with a timezone offset", async () => {
  const { status, body } = await send(event({ timestamp: "2026-07-04T20:00:00+08:00" }));
  assert.equal(status, 200);
  const saved = await prisma.event.findUniqueOrThrow({ where: { id: body.eventId } });
  assert.equal(saved.timestamp.toISOString(), "2026-07-04T12:00:00.000Z");
});

test("a session cannot move to another player", async () => {
  assert.equal((await send(event({ playerId: "owner", sessionId: "s-owned" }))).status, 200);
  assert.equal((await send(event({ playerId: "intruder", sessionId: "s-owned" }))).status, 409);
  // the refused request must not leave a player behind
  assert.equal(await prisma.player.count({ where: { projectId, externalPlayerId: "intruder" } }), 0);
});

test("a delayed event does not move last seen backwards", async () => {
  await send(event({ playerId: "late", timestamp: "2026-07-05T10:00:00Z" }));
  await send(event({ playerId: "late", timestamp: "2026-07-05T09:00:00Z" }));
  const player = await prisma.player.findFirstOrThrow({ where: { projectId, externalPlayerId: "late" } });
  assert.equal(player.lastSeenAt.toISOString(), "2026-07-05T10:00:00.000Z");
});

test("a burst from a brand-new player and session is saved in full", async () => {
  const results = await Promise.all(
    Array.from({ length: 25 }, (_, index) =>
      send(event({ playerId: "burst", sessionId: "s-burst", properties: { index } }))
    )
  );
  assert.deepEqual(results.filter((result) => result.status !== 200), []);
  assert.equal(await prisma.event.count({ where: { projectId, player: { externalPlayerId: "burst" } } }), 25);
  assert.equal(await prisma.player.count({ where: { projectId, externalPlayerId: "burst" } }), 1);
});

test("two players racing for one new session leave exactly one owner", async () => {
  for (let round = 0; round < 10; round++) {
    const sessionId = `s-race-${round}`;
    const names = [`racer-a-${round}`, `racer-b-${round}`];
    const results = await Promise.all(names.map((playerId) => send(event({ playerId, sessionId }))));
    assert.deepEqual(results.map((result) => result.status).sort(), [200, 409]);
    assert.equal(await prisma.player.count({ where: { projectId, externalPlayerId: { in: names } } }), 1);
  }
});
