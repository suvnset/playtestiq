import { NewProjectForm } from "@/components/dashboard/NewProjectForm";

export function NoProject() {
  return (
    <div className="max-w-[60ch]">
      <h1 className="display text-[28px] sm:text-[34px]">Add your first game</h1>
      <p className="mt-3 mb-6 text-soft">
        Create a project to get an API key. Your game sends events with it, and only you can see what arrives.
      </p>
      <NewProjectForm />
    </div>
  );
}
