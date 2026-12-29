"use client";

import { ChevronDown } from "lucide-react";
import { selectProject } from "@/app/dashboard/actions";

export function ProjectSwitcher({ projects, currentId }: { projects: { id: string; name: string }[]; currentId: string }) {
  return (
    <form action={selectProject} className="relative min-w-0">
      <select
        key={currentId}
        name="projectId"
        defaultValue={currentId}
        aria-label="Project"
        onChange={(event) => event.currentTarget.form?.requestSubmit()}
        className="h-9 w-full max-w-52 cursor-pointer appearance-none truncate border border-map-soft/40 bg-map pr-9 pl-3 text-sm font-semibold text-white hover:border-map-soft"
      >
        {projects.map((project) => (
          <option key={project.id} value={project.id}>
            {project.name}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute top-2.5 right-2.5 size-4 text-map-soft" />
      <noscript>
        <button className="ml-2 text-sm underline">Switch</button>
      </noscript>
    </form>
  );
}
