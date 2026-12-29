import { cache } from "react";
import { cookies } from "next/headers";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const PROJECT_COOKIE = "playtestiq_project";
export const DEMO_API_KEY = "demo_api_key";

// Every dashboard page reads its project through here, so nobody gets another account's data.
export const listProjects = cache(async () => {
  const user = await requireUser();
  return prisma.project.findMany({ where: { ownerId: user.id }, orderBy: { createdAt: "asc" } });
});

// The project picked in the header, falling back to the demo, then to any project.
export const getCurrentProject = cache(async () => {
  const [projects, cookieStore] = await Promise.all([listProjects(), cookies()]);
  const selected = cookieStore.get(PROJECT_COOKIE)?.value;
  return (
    projects.find((project) => project.id === selected) ??
    projects.find((project) => project.apiKey === DEMO_API_KEY) ??
    projects[0] ??
    null
  );
});
