import type { Prisma } from "@prisma/client";
import { z } from "zod";

// describes any value that can safely be stored in a prisma json field
const jsonValueSchema: z.ZodType<Prisma.InputJsonValue | null> = z.lazy(() =>
  z.union([
    z.string(),
    z.number().finite(),
    z.boolean(),
    z.null(),
    z.array(jsonValueSchema),
    z.record(z.string(), jsonValueSchema),
  ])
);

// keeps event properties as a json object instead of any javascript value
const eventPropertiesSchema: z.ZodType<Prisma.InputJsonObject> = z.record(
  z.string(),
  jsonValueSchema
);

// validates the request body accepted by post api events
export const trackEventSchema = z.object({
  apiKey: z.string().min(1),
  playerId: z.string().min(1),
  sessionId: z.string().optional(),
  eventName: z.string().min(1),
  properties: eventPropertiesSchema.default({}),
  timestamp: z.string().datetime().optional(),
});

// creates a typescript type from the same validation rules
export type TrackEventInput = z.infer<typeof trackEventSchema>;
