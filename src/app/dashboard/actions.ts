"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { nanoid } from "nanoid";
import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { PROJECT_COOKIE } from "@/lib/projects";

async function rememberProject(id: string) {
  (await cookies()).set(PROJECT_COOKIE, id, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
  });
}

export async function selectProject(formData: FormData) {
  const user = await requireUser();
  const id = String(formData.get("projectId") ?? "");
  const project = await prisma.project.findFirst({ where: { id, ownerId: user.id }, select: { id: true } });
  if (project) await rememberProject(project.id);
  redirect("/dashboard");
}

const projectNameSchema = z
  .string()
  .trim()
  .min(1, "Give the project a name.")
  .max(60, "Keep the name under 60 characters.");

export type CreateProjectState = { error: string | null; name: string };

export async function createProject(_previous: CreateProjectState, formData: FormData): Promise<CreateProjectState> {
  const user = await requireUser();
  const name = String(formData.get("name") ?? "");
  const parsed = projectNameSchema.safeParse(name);
  if (!parsed.success) return { error: parsed.error.issues[0].message, name };

  const project = await prisma.project.create({
    data: { ownerId: user.id, name: parsed.data, apiKey: `ptiq_${nanoid(24)}` },
  });
  await rememberProject(project.id);
  redirect("/dashboard/setup");
}
