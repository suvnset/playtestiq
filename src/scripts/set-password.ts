import { createInterface } from "node:readline/promises";
import { Writable } from "node:stream";
import { PrismaClient } from "@prisma/client";
import { emailSchema, hashPassword, newPasswordSchema } from "../lib/password";

const prisma = new PrismaClient();

// reads one line without showing it in the terminal
async function askPassword() {
  process.stdout.write("New password: ");
  const hidden = new Writable({ write: (_chunk, _encoding, done) => done() });
  const prompt = createInterface({ input: process.stdin, output: hidden, terminal: process.stdin.isTTY });
  const answer = await prompt.question("");
  prompt.close();
  process.stdout.write("\n");
  return answer;
}

async function main() {
  const email = emailSchema.safeParse(process.argv[2]);
  if (!email.success) throw new Error("Usage: npm run user:password -- you@example.com");

  const user = await prisma.user.findUnique({ where: { email: email.data } });
  if (!user) throw new Error(`No account uses ${email.data}.`);

  const password = newPasswordSchema.safeParse(await askPassword());
  if (!password.success) throw new Error(password.error.issues[0].message);

  // whoever was signed in with the old password has to sign in again
  await prisma.$transaction([
    prisma.user.update({ where: { id: user.id }, data: { passwordHash: await hashPassword(password.data) } }),
    prisma.authSession.deleteMany({ where: { userId: user.id } }),
  ]);
  console.log(`Password changed for ${user.email}.`);
}

main()
  .catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
