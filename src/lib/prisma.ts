import { PrismaClient } from "@prisma/client";

// stores the prisma client on the global object during local development
const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient;
};

// reuses the same prisma client during hot reloads
export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: ["query", "error", "warn"],
  });

// only cache the client globally outside production
if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
