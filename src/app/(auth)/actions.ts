"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { endSession, startSession } from "@/lib/auth";
import { safeNextPath } from "@/lib/auth-paths";
import { emailSchema, hashPassword, newPasswordSchema, verifyPassword } from "@/lib/password";
import { prisma } from "@/lib/prisma";
import { PROJECT_COOKIE } from "@/lib/projects";
import { clearAttempts, takeAttempt } from "@/lib/throttle";

export type AuthState = { email: string; errors: { email?: string; password?: string; form?: string } };

const text = (formData: FormData, name: string) => {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
};

const signUpSchema = z.object({ email: emailSchema, password: newPasswordSchema });

export async function signUp(_previous: AuthState, formData: FormData): Promise<AuthState> {
  const email = text(formData, "email");
  const parsed = signUpSchema.safeParse({ email, password: text(formData, "password") });
  if (!parsed.success) {
    const { fieldErrors } = z.flattenError(parsed.error);
    return { email, errors: { email: fieldErrors.email?.[0], password: fieldErrors.password?.[0] } };
  }

  const passwordHash = await hashPassword(parsed.data.password);
  let userId: string;
  try {
    userId = await prisma.$transaction(async (transaction) => {
      const user = await transaction.user.create({ data: { email: parsed.data.email, passwordHash } });
      // Projects made before accounts existed, and the seeded demo, go to the first account.
      if ((await transaction.user.count()) === 1) {
        await transaction.project.updateMany({ where: { ownerId: null }, data: { ownerId: user.id } });
      }
      return user.id;
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return { email, errors: { email: "This email already has an account. Sign in instead." } };
    }
    throw error;
  }

  await startSession(userId);
  redirect(safeNextPath(formData.get("next")));
}

// Checked when the email is unknown, so both cases take the same time to answer.
let unusedHash: Promise<string> | undefined;

export async function signIn(_previous: AuthState, formData: FormData): Promise<AuthState> {
  const email = text(formData, "email");
  const password = text(formData, "password");
  const wrong = { email, errors: { form: "That email and password do not match an account." } };

  const parsed = emailSchema.safeParse(email);
  if (!parsed.success || !password || password.length > 128) return wrong;
  if (!takeAttempt(parsed.data)) {
    return { email, errors: { form: "Too many attempts for this email. Wait 15 minutes and try again." } };
  }

  const user = await prisma.user.findUnique({ where: { email: parsed.data } });
  const hash = user?.passwordHash ?? (await (unusedHash ??= hashPassword("unused")));
  const matches = await verifyPassword(password, hash);
  if (!user || !matches) return wrong;

  clearAttempts(parsed.data);
  await startSession(user.id);
  redirect(safeNextPath(formData.get("next")));
}

export async function signOut() {
  await endSession();
  (await cookies()).delete(PROJECT_COOKIE);
  redirect("/sign-in");
}
