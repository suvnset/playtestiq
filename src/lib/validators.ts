import type { Prisma } from "@prisma/client";
import { z } from "zod";

// Postgres cannot store null characters, so they are refused instead of failing the save.
const safeText = z.string().refine((value) => !value.includes("\u0000"), "Remove null characters");
const name = safeText.min(1).max(200);

// describes any value that can safely be stored in a prisma json field
const jsonValueSchema: z.ZodType<Prisma.InputJsonValue | null> = z.lazy(() =>
  z.union([
    safeText,
    z.number().finite(),
    z.boolean(),
    z.null(),
    z.array(jsonValueSchema),
    z.record(safeText, jsonValueSchema),
  ])
);

// keeps event properties as a json object instead of any javascript value
const eventPropertiesSchema: z.ZodType<Prisma.InputJsonObject> = z.record(
  safeText,
  jsonValueSchema
);

// validates the request body accepted by post api events
export const trackEventSchema = z.object({
  apiKey: z.string().min(1),
  playerId: name,
  sessionId: safeText.max(200).optional(),
  eventName: name,
  properties: eventPropertiesSchema.default({}),
  // ISO 8601, in UTC or with an offset such as +08:00
  timestamp: z.iso.datetime({ offset: true }).optional(),
});

// creates a typescript type from the same validation rules
export type TrackEventInput = z.infer<typeof trackEventSchema>;
