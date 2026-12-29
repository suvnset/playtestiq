"use client";

import { useActionState } from "react";
import { createProject, type CreateProjectState } from "@/app/dashboard/actions";
import { field, primaryButton } from "@/components/ui/styles";

const initial: CreateProjectState = { error: null, name: "" };

export function NewProjectForm() {
  const [state, action, pending] = useActionState(createProject, initial);

  return (
    <form action={action}>
      <label htmlFor="project-name" className="block font-semibold">
        Game name
      </label>
      <div className="mt-1.5 flex flex-wrap gap-2">
        <input
          key={state.name}
          id="project-name"
          name="name"
          defaultValue={state.name}
          maxLength={60}
          required
          aria-invalid={state.error ? true : undefined}
          aria-describedby={state.error ? "project-error" : undefined}
          className={`${field} h-11 w-64 max-w-full flex-1 sm:flex-none`}
        />
        <button disabled={pending} className={primaryButton}>
          {pending ? "Creating" : "Create project"}
        </button>
      </div>
      {state.error && (
        <p id="project-error" role="alert" className="mt-2 text-sm font-semibold text-rust">
          {state.error}
        </p>
      )}
    </form>
  );
}
