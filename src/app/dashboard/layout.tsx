import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { LogOut } from "lucide-react";
import { signOut } from "@/app/(auth)/actions";
import { DashboardNav } from "@/components/dashboard/DashboardNav";
import { ProjectSwitcher } from "@/components/dashboard/ProjectSwitcher";
import { Logo } from "@/components/ui/Logo";
import { getLastEvent } from "@/lib/analytics";
import { requireUser } from "@/lib/auth";
import { formatRelativeDate } from "@/lib/format";
import { getCurrentProject, listProjects } from "@/lib/projects";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: { default: "Overview | PlaytestIQ", template: "%s | PlaytestIQ" },
};

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [user, project, projects] = await Promise.all([requireUser(), getCurrentProject(), listProjects()]);
  const lastEvent = project && (await getLastEvent(project.id));

  return (
    <>
      <a href="#content" className="absolute z-50 -translate-y-full bg-lime px-4 py-2 font-bold focus:translate-y-0">
        Skip to content
      </a>
      <header className="on-dark bg-map text-white">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
          <div className="flex h-16 items-center justify-between gap-4">
            <Link href="/" aria-label="PlaytestIQ home" className="shrink-0">
              <Logo onDark />
            </Link>
            <div className="flex min-w-0 items-center gap-4">
              {project && (
                <>
                  <span className="hidden text-sm whitespace-nowrap text-map-soft lg:inline">
                    {lastEvent ? `Last event ${formatRelativeDate(lastEvent.timestamp)}` : "No events yet"}
                  </span>
                  <ProjectSwitcher projects={projects.map(({ id, name }) => ({ id, name }))} currentId={project.id} />
                </>
              )}
              <span className="hidden max-w-52 truncate text-sm font-semibold sm:inline" title={user.email}>
                {user.email}
              </span>
              <form action={signOut} className="shrink-0">
                <button aria-label="Sign out" title="Sign out" className="flex size-9 cursor-pointer items-center justify-center text-map-soft transition-colors hover:text-white">
                  <LogOut className="size-4.5" />
                </button>
              </form>
            </div>
          </div>
          <Suspense fallback={<div className="h-11" />}>
            <DashboardNav />
          </Suspense>
        </div>
      </header>
      <main id="content" className="mx-auto w-full max-w-[1280px] flex-1 px-5 pt-8 pb-20 sm:px-8 sm:pt-10">
        {children}
      </main>
    </>
  );
}
